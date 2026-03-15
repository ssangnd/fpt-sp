-- Migration: Add sodium column to meal_items
-- Created: 2026-01-19
-- Purpose: Track sodium/salt intake for better nutrition monitoring

-- ============================================
-- Add sodium column to meal_items table
-- ============================================

ALTER TABLE meal_items 
ADD COLUMN IF NOT EXISTS sodium FLOAT CHECK (sodium >= 0);

-- ============================================
-- Add comment
-- ============================================

COMMENT ON COLUMN meal_items.sodium IS 'Sodium content in milligrams (mg). Recommended daily intake: 1500-2300mg';

-- ============================================
-- Verify the changes
-- ============================================

-- Check table structure
\d meal_items

-- ============================================
-- Example data with sodium
-- ============================================

-- Common sodium values (mg):
-- - Yến mạch: 0-5mg
-- - Trứng luộc: 70mg
-- - Ức gà nướng (100g): 80mg
-- - Cơm trắng: 5mg
-- - Cá hồi nướng (100g): 60mg
-- - Salad rau: 10-20mg
-- - Protein shake: 100-200mg
-- - Sữa chua: 50mg

-- Example update:
-- UPDATE meal_items SET sodium = 75 WHERE name LIKE '%trứng%';
-- UPDATE meal_items SET sodium = 80 WHERE name LIKE '%gà%';
-- UPDATE meal_items SET sodium = 60 WHERE name LIKE '%cá%';

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

-- To rollback:
-- ALTER TABLE meal_items DROP COLUMN IF EXISTS sodium;
