-- ============================================
-- MIGRATION: Add Training Program Sections
-- ============================================
-- This migration adds a normalized structure for training program sections
-- to avoid data duplication and support section names like "ARMS + ABS + CALFS"
-- ============================================

-- Step 1: Create training_program_sections table
CREATE TABLE IF NOT EXISTS training_program_sections (
    id SERIAL PRIMARY KEY,
    program_id INTEGER NOT NULL REFERENCES training_programs(id) ON DELETE CASCADE,
    section_name VARCHAR(200) NOT NULL,
    day_of_week day_of_week_type NOT NULL,
    section_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Step 2: Add new columns to training_program_items (before removing day_of_week)
ALTER TABLE training_program_items 
    ADD COLUMN IF NOT EXISTS section_id INTEGER,
    ADD COLUMN IF NOT EXISTS "order" INTEGER,
    ADD COLUMN IF NOT EXISTS rpe INTEGER CHECK (rpe >= 1 AND rpe <= 10),
    ADD COLUMN IF NOT EXISTS rir INTEGER,
    ADD COLUMN IF NOT EXISTS tempo VARCHAR(20),
    ADD COLUMN IF NOT EXISTS note TEXT;

-- Step 3: Migrate existing data
-- Create sections from existing day_of_week groupings
INSERT INTO training_program_sections (program_id, section_name, day_of_week, section_order)
SELECT DISTINCT 
    program_id,
    INITCAP(day_of_week::text) as section_name,  -- Use day name as default section name
    day_of_week,
    CASE day_of_week
        WHEN 'monday' THEN 1
        WHEN 'tuesday' THEN 2
        WHEN 'wednesday' THEN 3
        WHEN 'thursday' THEN 4
        WHEN 'friday' THEN 5
        WHEN 'saturday' THEN 6
        WHEN 'sunday' THEN 7
    END as section_order
FROM training_program_items
ON CONFLICT DO NOTHING;

-- Update training_program_items with section_id
UPDATE training_program_items tpi
SET section_id = tps.id
FROM training_program_sections tps
WHERE tpi.program_id = tps.program_id 
  AND tpi.day_of_week = tps.day_of_week;

-- Set order based on existing id (temporary, should be updated manually)
UPDATE training_program_items
SET "order" = subquery.row_num
FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY program_id, day_of_week ORDER BY id) as row_num
    FROM training_program_items
) AS subquery
WHERE training_program_items.id = subquery.id;

-- Step 4: Make section_id NOT NULL and add foreign key
ALTER TABLE training_program_items
    ALTER COLUMN section_id SET NOT NULL,
    ALTER COLUMN "order" SET NOT NULL,
    ADD CONSTRAINT fk_tp_items_section FOREIGN KEY (section_id) REFERENCES training_program_sections(id) ON DELETE CASCADE;

-- Step 5: Remove day_of_week from training_program_items (no longer needed)
ALTER TABLE training_program_items DROP COLUMN IF EXISTS day_of_week;

-- Step 6: Create indexes
CREATE INDEX IF NOT EXISTS idx_tp_sections_program_id ON training_program_sections(program_id);
CREATE INDEX IF NOT EXISTS idx_tp_sections_day_of_week ON training_program_sections(day_of_week);
CREATE INDEX IF NOT EXISTS idx_tp_items_section_id ON training_program_items(section_id);
CREATE INDEX IF NOT EXISTS idx_tp_items_order ON training_program_items(section_id, "order");

-- Step 7: Add comments
COMMENT ON TABLE training_program_sections IS 'Training program sections (e.g., "ARMS + ABS + CALFS", "Push + Pull")';
COMMENT ON COLUMN training_program_sections.section_name IS 'Name of the training section';
COMMENT ON COLUMN training_program_sections.section_order IS 'Order of section within the week';
COMMENT ON COLUMN training_program_items."order" IS 'Order of exercise within the section';
COMMENT ON COLUMN training_program_items.rpe IS 'Rate of Perceived Exertion (1-10)';
COMMENT ON COLUMN training_program_items.rir IS 'Reps In Reserve';
COMMENT ON COLUMN training_program_items.tempo IS 'Exercise tempo (e.g., "2.0.1.0")';
COMMENT ON COLUMN training_program_items.note IS 'Additional notes for the exercise';

