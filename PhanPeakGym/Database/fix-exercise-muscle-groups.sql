-- ============================================
-- FIX: Exercise Muscle Groups Table
-- ============================================
-- This script fixes the constraint issue with exercise_muscle_groups table
-- Run this if you encounter constraint errors during TypeORM synchronization
-- ============================================

-- Drop the table if it exists (this will cascade delete all constraints)
DROP TABLE IF EXISTS exercise_muscle_groups CASCADE;

-- Recreate the table with correct structure
CREATE TABLE exercise_muscle_groups (
    id SERIAL PRIMARY KEY,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    muscle_group_id INTEGER NOT NULL REFERENCES muscle_groups(id) ON DELETE CASCADE,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(exercise_id, muscle_group_id)
);

-- Recreate indexes
CREATE INDEX idx_exercise_muscle_groups_exercise_id ON exercise_muscle_groups(exercise_id);
CREATE INDEX idx_exercise_muscle_groups_muscle_group_id ON exercise_muscle_groups(muscle_group_id);
CREATE INDEX idx_exercise_muscle_groups_primary ON exercise_muscle_groups(exercise_id, is_primary) WHERE is_primary = TRUE;

-- Add comments
COMMENT ON TABLE exercise_muscle_groups IS 'Many-to-many relationship between exercises and muscle groups';
COMMENT ON COLUMN exercise_muscle_groups.is_primary IS 'True if this is a primary muscle group targeted by the exercise';

