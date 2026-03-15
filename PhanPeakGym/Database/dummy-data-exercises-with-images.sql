-- ============================================
-- SAMPLE DATA: Exercises with Multiple Images
-- ============================================
-- This file provides examples of exercises with multiple images
-- Run this AFTER the main dummy-data.sql or migration script
--
-- NOTE: These are example URLs - replace with your actual Firebase Storage URLs

-- Update Bench Press with multiple images
UPDATE exercises 
SET images = '[
  {"url": "https://storage.googleapis.com/your-bucket/exercises/bench-press-start.jpg", "order": 1, "caption": "Starting position"},
  {"url": "https://storage.googleapis.com/your-bucket/exercises/bench-press-mid.jpg", "order": 2, "caption": "Mid position"},
  {"url": "https://storage.googleapis.com/your-bucket/exercises/bench-press-end.jpg", "order": 3, "caption": "Fully extended"}
]'::jsonb
WHERE id = 1;

-- Update Squat with multiple images
UPDATE exercises 
SET images = '[
  {"url": "https://storage.googleapis.com/your-bucket/exercises/squat-start.jpg", "order": 1, "caption": "Starting position"},
  {"url": "https://storage.googleapis.com/your-bucket/exercises/squat-bottom.jpg", "order": 2, "caption": "Bottom position"},
  {"url": "https://storage.googleapis.com/your-bucket/exercises/squat-side-view.jpg", "order": 3, "caption": "Side view"}
]'::jsonb
WHERE id = 2;

-- Update Deadlift with multiple images (no captions)
UPDATE exercises 
SET images = '[
  {"url": "https://storage.googleapis.com/your-bucket/exercises/deadlift-1.jpg", "order": 1},
  {"url": "https://storage.googleapis.com/your-bucket/exercises/deadlift-2.jpg", "order": 2},
  {"url": "https://storage.googleapis.com/your-bucket/exercises/deadlift-3.jpg", "order": 3},
  {"url": "https://storage.googleapis.com/your-bucket/exercises/deadlift-4.jpg", "order": 4}
]'::jsonb
WHERE id = 3;

-- Update Pull-ups with single image (still uses array format)
UPDATE exercises 
SET images = '[
  {"url": "https://storage.googleapis.com/your-bucket/exercises/pullups.jpg", "order": 1}
]'::jsonb
WHERE id = 4;

-- Verify the updates
SELECT 
  id, 
  name->>'en' as exercise_name,
  jsonb_array_length(images) as image_count,
  images
FROM exercises 
WHERE images IS NOT NULL
ORDER BY id;

