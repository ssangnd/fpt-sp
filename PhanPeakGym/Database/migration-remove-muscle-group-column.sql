-- ============================================
-- MIGRATION: Remove muscle_group column from exercises table
-- ============================================
-- This migration removes the deprecated muscle_group JSONB column
-- since we now use the exercise_muscle_groups many-to-many table
-- ============================================

-- Drop the muscle_group column
ALTER TABLE exercises DROP COLUMN IF EXISTS muscle_group;

COMMENT ON TABLE exercises IS 'Exercise library with instructions. Muscle groups are now stored in exercise_muscle_groups table.';

