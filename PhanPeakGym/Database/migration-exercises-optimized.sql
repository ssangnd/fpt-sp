-- ============================================
-- MIGRATION: Optimize Exercises Database Structure
-- ============================================
-- This migration adds:
-- 1. Exercise categories (strength, core, cardio, etc.) with multi-language support
-- 2. Difficulty levels (beginner, intermediate, advanced)
-- 3. Muscle groups with multi-language support
-- 4. Many-to-many relationship between exercises and muscle groups
-- ============================================

-- Drop existing types and tables if they exist (in reverse order of dependencies)
DROP TABLE IF EXISTS exercise_muscle_groups CASCADE;
DROP TABLE IF EXISTS muscle_groups CASCADE;
DROP TABLE IF EXISTS exercise_categories CASCADE;
DROP TYPE IF EXISTS exercise_difficulty_level CASCADE;

-- ============================================
-- CREATE ENUM TYPES
-- ============================================
CREATE TYPE exercise_difficulty_level AS ENUM ('beginner', 'intermediate', 'advanced');

-- ============================================
-- EXERCISE CATEGORIES TABLE
-- ============================================
-- Categories like: strength, core, cardio, flexibility, balance, etc.
CREATE TABLE exercise_categories (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL, -- e.g., 'strength', 'core', 'cardio'
    name JSONB NOT NULL, -- Multi-language: {"en": "Strength", "vi": "Sức mạnh"}
    icon VARCHAR(100), -- Optional icon identifier
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE exercise_categories IS 'Exercise categories with multi-language support';
COMMENT ON COLUMN exercise_categories.code IS 'Unique code identifier for the category (e.g., strength, core)';
COMMENT ON COLUMN exercise_categories.name IS 'Multi-language category name';

-- ============================================
-- MUSCLE GROUPS TABLE
-- ============================================
-- Muscle groups like: chest, back, legs, arms, shoulders, abs, etc.
CREATE TABLE muscle_groups (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL, -- e.g., 'chest', 'back', 'legs'
    name JSONB NOT NULL, -- Multi-language: {"en": "Chest", "vi": "Ngực"}
    icon VARCHAR(100), -- Optional icon identifier
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE muscle_groups IS 'Muscle groups with multi-language support';
COMMENT ON COLUMN muscle_groups.code IS 'Unique code identifier for the muscle group (e.g., chest, back)';
COMMENT ON COLUMN muscle_groups.name IS 'Multi-language muscle group name';

-- ============================================
-- UPDATE EXERCISES TABLE
-- ============================================
-- Add new columns to exercises table
ALTER TABLE exercises
    ADD COLUMN category_id INTEGER REFERENCES exercise_categories(id) ON DELETE SET NULL,
    ADD COLUMN difficulty exercise_difficulty_level,
    ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Note: muscle_group column has been removed in favor of exercise_muscle_groups table
-- If you need to migrate old data, do it before running this migration

COMMENT ON COLUMN exercises.category_id IS 'Reference to exercise category';
COMMENT ON COLUMN exercises.difficulty IS 'Difficulty level: beginner, intermediate, or advanced';

-- ============================================
-- EXERCISE_MUSCLE_GROUPS TABLE (Many-to-Many)
-- ============================================
-- Junction table for exercises and muscle groups
CREATE TABLE exercise_muscle_groups (
    id SERIAL PRIMARY KEY,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    muscle_group_id INTEGER NOT NULL REFERENCES muscle_groups(id) ON DELETE CASCADE,
    is_primary BOOLEAN DEFAULT FALSE, -- Indicates if this is a primary muscle group
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(exercise_id, muscle_group_id) -- Prevent duplicate associations
);

COMMENT ON TABLE exercise_muscle_groups IS 'Many-to-many relationship between exercises and muscle groups';
COMMENT ON COLUMN exercise_muscle_groups.is_primary IS 'True if this is a primary muscle group targeted by the exercise';

-- ============================================
-- INDEXES for better query performance
-- ============================================
CREATE INDEX idx_exercises_category_id ON exercises(category_id);
CREATE INDEX idx_exercises_difficulty ON exercises(difficulty);
CREATE INDEX idx_exercise_muscle_groups_exercise_id ON exercise_muscle_groups(exercise_id);
CREATE INDEX idx_exercise_muscle_groups_muscle_group_id ON exercise_muscle_groups(muscle_group_id);
CREATE INDEX idx_exercise_muscle_groups_primary ON exercise_muscle_groups(exercise_id, is_primary) WHERE is_primary = TRUE;

-- ============================================
-- TRIGGERS for updated_at timestamps
-- ============================================
CREATE TRIGGER update_exercise_categories_updated_at BEFORE UPDATE ON exercise_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_muscle_groups_updated_at BEFORE UPDATE ON muscle_groups
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exercises_updated_at BEFORE UPDATE ON exercises
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- INSERT DEFAULT DATA
-- ============================================

-- Insert default exercise categories
INSERT INTO exercise_categories (code, name) VALUES
    ('strength', '{"en": "Strength", "vi": "Sức mạnh"}'),
    ('core', '{"en": "Core", "vi": "Cốt lõi"}'),
    ('cardio', '{"en": "Cardio", "vi": "Tim mạch"}'),
    ('flexibility', '{"en": "Flexibility", "vi": "Linh hoạt"}'),
    ('balance', '{"en": "Balance", "vi": "Cân bằng"}'),
    ('endurance', '{"en": "Endurance", "vi": "Sức bền"}'),
    ('plyometric', '{"en": "Plyometric", "vi": "Plyometric"}'),
    ('mobility', '{"en": "Mobility", "vi": "Di động"}');

-- Insert default muscle groups
INSERT INTO muscle_groups (code, name) VALUES
    ('chest', '{"en": "Chest", "vi": "Ngực"}'),
    ('back', '{"en": "Back", "vi": "Lưng"}'),
    ('shoulders', '{"en": "Shoulders", "vi": "Vai"}'),
    ('biceps', '{"en": "Biceps", "vi": "Cơ tay trước"}'),
    ('triceps', '{"en": "Triceps", "vi": "Cơ tay sau"}'),
    ('forearms', '{"en": "Forearms", "vi": "Cẳng tay"}'),
    ('abs', '{"en": "Abs", "vi": "Bụng"}'),
    ('obliques', '{"en": "Obliques", "vi": "Cơ xiên"}'),
    ('quadriceps', '{"en": "Quadriceps", "vi": "Cơ đùi trước"}'),
    ('hamstrings', '{"en": "Hamstrings", "vi": "Cơ đùi sau"}'),
    ('glutes', '{"en": "Glutes", "vi": "Mông"}'),
    ('calves', '{"en": "Calves", "vi": "Bắp chân"}'),
    ('full_body', '{"en": "Full Body", "vi": "Toàn thân"}'),
    ('lower_back', '{"en": "Lower Back", "vi": "Lưng dưới"}'),
    ('traps', '{"en": "Traps", "vi": "Cơ cầu vai"}'),
    ('lats', '{"en": "Lats", "vi": "Cơ xô"}');

-- ============================================
-- MIGRATION NOTES
-- ============================================
-- 1. The old muscle_group JSONB column in exercises table is kept for backward compatibility
--    You can migrate existing data using a script like:
--    
--    UPDATE exercises e
--    SET category_id = (SELECT id FROM exercise_categories WHERE code = 'strength')
--    WHERE e.muscle_group IS NOT NULL;
--
-- 2. To migrate muscle_group data to the new structure, you would need to:
--    - Parse the JSONB muscle_group field
--    - Match it with muscle_groups table
--    - Insert into exercise_muscle_groups junction table
--
-- 3. After migration is complete, you can drop the old muscle_group column:
--    ALTER TABLE exercises DROP COLUMN muscle_group;

