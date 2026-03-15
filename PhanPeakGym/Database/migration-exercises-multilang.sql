-- Migration Script: Update exercises table to support multi-language
-- Run this script to update existing database schema

-- Step 1: Add new JSONB columns (temporary)
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS name_new JSONB;
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS muscle_group_new JSONB;
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS description_new JSONB;

-- Step 2: Migrate existing data to JSONB format
-- Convert existing VARCHAR/TEXT to JSONB with default 'en' language
UPDATE exercises 
SET name_new = jsonb_build_object('en', name, 'vi', name)
WHERE name_new IS NULL;

UPDATE exercises 
SET muscle_group_new = jsonb_build_object('en', muscle_group, 'vi', muscle_group)
WHERE muscle_group_new IS NULL AND muscle_group IS NOT NULL;

UPDATE exercises 
SET description_new = jsonb_build_object('en', description, 'vi', description)
WHERE description_new IS NULL AND description IS NOT NULL;

-- Step 3: Drop old columns
ALTER TABLE exercises DROP COLUMN IF EXISTS name;
ALTER TABLE exercises DROP COLUMN IF EXISTS muscle_group;
ALTER TABLE exercises DROP COLUMN IF EXISTS description;

-- Step 4: Rename new columns to original names
ALTER TABLE exercises RENAME COLUMN name_new TO name;
ALTER TABLE exercises RENAME COLUMN muscle_group_new TO muscle_group;
ALTER TABLE exercises RENAME COLUMN description_new TO description;

-- Step 5: Add NOT NULL constraint to name column
ALTER TABLE exercises ALTER COLUMN name SET NOT NULL;

-- Verification query (uncomment to check)
-- SELECT id, name, muscle_group, description FROM exercises LIMIT 5;

