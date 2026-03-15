-- Migration: Convert exercise image field from VARCHAR to JSONB array
-- Purpose: Allow storing multiple images for each exercise with metadata
-- Date: 2026-01-09
-- Author: System Migration

-- ============================================
-- STEP 1: Backup existing data (optional but recommended)
-- ============================================
-- CREATE TABLE exercises_backup AS SELECT * FROM exercises;

-- ============================================
-- STEP 2: Add new column images as JSONB
-- ============================================
ALTER TABLE exercises ADD COLUMN images JSONB;

-- ============================================
-- STEP 3: Migrate existing data from image (VARCHAR) to images (JSONB)
-- ============================================
-- Convert existing single image URLs to JSONB array format
-- If image is NULL or empty, set images to NULL
-- Otherwise, create a JSONB array with one object: [{"url": "...", "order": 1}]
UPDATE exercises
SET images = 
  CASE 
    WHEN image IS NULL OR image = '' THEN NULL
    ELSE jsonb_build_array(
      jsonb_build_object(
        'url', image,
        'order', 1
      )
    )
  END;

-- ============================================
-- STEP 4: Drop old column
-- ============================================
ALTER TABLE exercises DROP COLUMN image;

-- ============================================
-- STEP 5: Add comment for documentation
-- ============================================
COMMENT ON COLUMN exercises.images IS 'Array of exercise images in JSONB format: [{"url": "https://...", "order": 1, "caption": "optional"}]';

-- ============================================
-- VERIFICATION QUERIES (Run these to verify migration)
-- ============================================
-- Check total exercises
-- SELECT COUNT(*) as total_exercises FROM exercises;

-- Check exercises with images
-- SELECT COUNT(*) as exercises_with_images FROM exercises WHERE images IS NOT NULL;

-- Sample of migrated data
-- SELECT id, name, images FROM exercises LIMIT 5;

-- Check JSONB structure
-- SELECT id, name->>'en' as name_en, 
--        jsonb_array_length(images) as image_count,
--        images
-- FROM exercises 
-- WHERE images IS NOT NULL
-- LIMIT 5;

-- ============================================
-- ROLLBACK (if needed)
-- ============================================
-- To rollback this migration:
-- 1. ALTER TABLE exercises ADD COLUMN image VARCHAR(500);
-- 2. UPDATE exercises SET image = images->0->>'url' WHERE images IS NOT NULL AND jsonb_array_length(images) > 0;
-- 3. ALTER TABLE exercises DROP COLUMN images;

