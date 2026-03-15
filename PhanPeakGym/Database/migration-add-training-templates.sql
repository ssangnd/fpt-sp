-- ============================================
-- MIGRATION: Add Training Program Templates
-- ============================================
-- This migration adds template tables to support reusable training programs
-- Templates can be assigned to multiple clients
-- ============================================

-- Step 1: Create training_program_templates table
CREATE TABLE IF NOT EXISTS training_program_templates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    week INTEGER NOT NULL,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Step 2: Create training_program_template_sections table
CREATE TABLE IF NOT EXISTS training_program_template_sections (
    id SERIAL PRIMARY KEY,
    template_id INTEGER NOT NULL REFERENCES training_program_templates(id) ON DELETE CASCADE,
    section_name VARCHAR(200) NOT NULL,
    day_of_week day_of_week_type NOT NULL,
    section_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Step 3: Create training_program_template_items table
CREATE TABLE IF NOT EXISTS training_program_template_items (
    id SERIAL PRIMARY KEY,
    template_section_id INTEGER NOT NULL REFERENCES training_program_template_sections(id) ON DELETE CASCADE,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
    "order" INTEGER NOT NULL,
    sets INTEGER NOT NULL CHECK (sets > 0),
    reps VARCHAR(50) NOT NULL,
    rpe INTEGER CHECK (rpe >= 1 AND rpe <= 10),
    rir INTEGER,
    tempo VARCHAR(20),
    note TEXT,
    rest_seconds INTEGER DEFAULT 60 CHECK (rest_seconds >= 0)
);

-- Step 4: Add template_id to training_programs (to track source template)
ALTER TABLE training_programs 
    ADD COLUMN IF NOT EXISTS template_id INTEGER REFERENCES training_program_templates(id) ON DELETE SET NULL;

-- Step 5: Create indexes
CREATE INDEX IF NOT EXISTS idx_tp_templates_created_by ON training_program_templates(created_by);
CREATE INDEX IF NOT EXISTS idx_tp_templates_active ON training_program_templates(is_active);
CREATE INDEX IF NOT EXISTS idx_tp_template_sections_template_id ON training_program_template_sections(template_id);
CREATE INDEX IF NOT EXISTS idx_tp_template_sections_day_of_week ON training_program_template_sections(day_of_week);
CREATE INDEX IF NOT EXISTS idx_tp_template_items_section_id ON training_program_template_items(template_section_id);
CREATE INDEX IF NOT EXISTS idx_tp_template_items_order ON training_program_template_items(template_section_id, "order");
CREATE INDEX IF NOT EXISTS idx_tp_programs_template_id ON training_programs(template_id);

-- Step 6: Add comments
COMMENT ON TABLE training_program_templates IS 'Reusable training program templates that can be assigned to multiple clients';
COMMENT ON COLUMN training_program_templates.name IS 'Template name (e.g., "Week 1 - Beginner Program")';
COMMENT ON COLUMN training_program_templates.is_active IS 'Whether the template is active and can be used';
COMMENT ON TABLE training_program_template_sections IS 'Sections within a template';
COMMENT ON TABLE training_program_template_items IS 'Exercise items within a template section';
COMMENT ON COLUMN training_programs.template_id IS 'Reference to the template this program was created from (if any)';

-- Step 7: Add trigger for updated_at
CREATE TRIGGER update_training_program_templates_updated_at BEFORE UPDATE ON training_program_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

