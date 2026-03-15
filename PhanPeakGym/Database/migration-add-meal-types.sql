-- Migration: Add pre_workout and post_workout meal types
-- Created: 2026-01-19
-- Purpose: Add meal types for pre-workout and post-workout meals

-- ============================================
-- Add new values to meal_type_enum
-- ============================================

-- In PostgreSQL, you cannot directly add values to an ENUM that's already in use
-- We need to use ALTER TYPE ... ADD VALUE

-- Add pre_workout meal type
ALTER TYPE meal_type_enum ADD VALUE IF NOT EXISTS 'pre_workout';

-- Add post_workout meal type
ALTER TYPE meal_type_enum ADD VALUE IF NOT EXISTS 'post_workout';

-- ============================================
-- Verify the changes
-- ============================================

-- Check all meal_type_enum values
SELECT enum_range(NULL::meal_type_enum);

-- Expected result:
-- {breakfast,lunch,dinner,snack,pre_workout,post_workout}

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

-- Note: PostgreSQL doesn't support removing ENUM values directly
-- To rollback, you would need to:
-- 1. Create a new ENUM type without the unwanted values
-- 2. Convert all columns using the old ENUM to the new one
-- 3. Drop the old ENUM and rename the new one

-- This is complex and should be done carefully in production
-- For now, the new values can simply remain unused if rollback is needed

COMMENT ON TYPE meal_type_enum IS 'Meal types: breakfast, lunch, dinner, snack, pre_workout, post_workout';
