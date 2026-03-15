-- Migration: Add time column to meal_items
-- Created: 2026-01-19
-- Purpose: Add time field to specify when to eat each meal

-- ============================================
-- Add time column to meal_items table
-- ============================================

ALTER TABLE meal_items 
ADD COLUMN IF NOT EXISTS time TIME;

-- ============================================
-- Add comment
-- ============================================

COMMENT ON COLUMN meal_items.time IS 'Time of day for the meal (HH:MM format, e.g. 07:30, 12:00, 19:00)';

-- ============================================
-- Verify the changes
-- ============================================

-- Check table structure
\d meal_items

-- ============================================
-- Example data with time
-- ============================================

-- UPDATE meal_items SET time = '07:00' WHERE meal_type = 'breakfast';
-- UPDATE meal_items SET time = '12:00' WHERE meal_type = 'lunch';
-- UPDATE meal_items SET time = '16:30' WHERE meal_type = 'pre_workout';
-- UPDATE meal_items SET time = '19:00' WHERE meal_type = 'post_workout';
-- UPDATE meal_items SET time = '20:00' WHERE meal_type = 'dinner';

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

-- To rollback:
-- ALTER TABLE meal_items DROP COLUMN IF EXISTS time;
