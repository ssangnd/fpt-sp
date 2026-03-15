-- Migration: Add image column to contract_payments
-- Created: 2026-01-19
-- Purpose: Store payment receipt/proof image URL

-- ============================================
-- Add image column to contract_payments table
-- ============================================

ALTER TABLE contract_payments 
ADD COLUMN IF NOT EXISTS image VARCHAR(500);

-- ============================================
-- Add comment
-- ============================================

COMMENT ON COLUMN contract_payments.image IS 'URL of payment receipt/proof image (stored in Firebase Storage or similar)';

-- ============================================
-- Verify the changes
-- ============================================

-- Check table structure
\d contract_payments

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

-- To rollback:
-- ALTER TABLE contract_payments DROP COLUMN IF EXISTS image;
