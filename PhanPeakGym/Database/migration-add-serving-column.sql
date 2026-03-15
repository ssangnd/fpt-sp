-- Migration: Add serving column to meal_items
-- Created: 2026-01-19
-- Purpose: Track serving size/portion for each meal item (e.g., "100g", "1 quả", "1 chén")

-- ============================================
-- Add serving column to meal_items table
-- ============================================

ALTER TABLE meal_items 
ADD COLUMN IF NOT EXISTS serving VARCHAR(100);

-- ============================================
-- Add comment
-- ============================================

COMMENT ON COLUMN meal_items.serving IS 'Serving size/portion description (e.g., "100g", "1 quả", "1 chén", "200ml", "1 lát")';

-- ============================================
-- Example data with serving
-- ============================================

-- Common serving examples:
-- - "100g" - 100 grams
-- - "1 quả" - 1 piece (for fruits like banana, apple)
-- - "1 trái" - 1 piece (for fruits)
-- - "1 chén" - 1 bowl (for rice, soup)
-- - "200ml" - 200 milliliters (for drinks)
-- - "1 lát" - 1 slice (for bread)
-- - "1 hộp" - 1 box (for yogurt)
-- - "1 củ" - 1 piece (for potatoes, sweet potatoes)
-- - "2 quả trứng" - 2 eggs
-- - "150g" - 150 grams

-- Example update:
-- UPDATE meal_items SET serving = '100g' WHERE name LIKE '%gà%';
-- UPDATE meal_items SET serving = '1 quả' WHERE name LIKE '%chuối%';
-- UPDATE meal_items SET serving = '1 chén' WHERE name LIKE '%cơm%';

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

-- To rollback:
-- ALTER TABLE meal_items DROP COLUMN IF EXISTS serving;
