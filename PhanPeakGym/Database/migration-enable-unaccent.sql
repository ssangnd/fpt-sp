-- ============================================
-- MIGRATION: Enable unaccent extension for Vietnamese search
-- ============================================
-- This migration enables the unaccent extension to support
-- Vietnamese text search without diacritics
-- Example: "Nguyen" will match "Nguyễn", "nguyen" will match "Nguyễn"
-- ============================================

-- Enable unaccent extension
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Create a function to remove Vietnamese diacritics
-- This function uses unaccent to remove accents from Vietnamese text
CREATE OR REPLACE FUNCTION unaccent_vietnamese(text)
RETURNS text AS $$
BEGIN
  RETURN unaccent('unaccent', $1);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Create index for faster search on full_name (optional but recommended)
-- This will help with performance when searching by name
-- Note: This index uses unaccent function, so it will be slower to update
-- but faster to search
CREATE INDEX IF NOT EXISTS idx_clients_full_name_unaccent 
ON clients (unaccent_vietnamese(LOWER(full_name)));

-- Create index for email search (optional)
CREATE INDEX IF NOT EXISTS idx_clients_email_unaccent 
ON clients (unaccent_vietnamese(LOWER(email)));

-- Create index for phone search (optional)
CREATE INDEX IF NOT EXISTS idx_clients_phone 
ON clients (phone) WHERE phone IS NOT NULL;

-- Add comments
COMMENT ON FUNCTION unaccent_vietnamese(text) IS 'Remove Vietnamese diacritics for search purposes';
COMMENT ON INDEX idx_clients_full_name_unaccent IS 'Index for Vietnamese name search without diacritics';
COMMENT ON INDEX idx_clients_email_unaccent IS 'Index for email search without diacritics';

