-- Migration: Add status column to contract_payments
-- Created: 2026-01-19
-- Purpose: Track status of individual payment records

-- ============================================
-- Create payment status enum for payments
-- ============================================

CREATE TYPE IF NOT EXISTS payment_record_status_type AS ENUM ('pending', 'completed', 'cancelled');

-- ============================================
-- Add status column to contract_payments table
-- ============================================

ALTER TABLE contract_payments 
ADD COLUMN IF NOT EXISTS status payment_record_status_type DEFAULT 'pending';

-- ============================================
-- Add comment
-- ============================================

COMMENT ON TYPE payment_record_status_type IS 'Status of individual payment record: pending (waiting), completed (successful), cancelled (cancelled)';
COMMENT ON COLUMN contract_payments.status IS 'Status of this payment record. Default: pending';

-- ============================================
-- Update existing records
-- ============================================

-- Set all existing payments to 'completed' (assuming they were already processed)
UPDATE contract_payments SET status = 'completed' WHERE status IS NULL;

-- ============================================
-- Verify the changes
-- ============================================

-- Check table structure
\d contract_payments

-- Check enum values
SELECT enum_range(NULL::payment_record_status_type);

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

-- To rollback:
-- ALTER TABLE contract_payments DROP COLUMN IF EXISTS status;
-- DROP TYPE IF EXISTS payment_record_status_type;
