# Payment Status Migration

## ✅ Tổng Quan

Thêm cột `status` vào bảng `contract_payments` để theo dõi trạng thái của từng khoản thanh toán.

## 📋 Status Values

| Status | Mô tả | Sử dụng |
|--------|-------|---------|
| `pending` | Đang chờ xử lý | Khoản thanh toán mới tạo, chưa được xác nhận |
| `completed` | Đã hoàn thành | Khoản thanh toán đã được xác nhận và hoàn tất |
| `cancelled` | Đã hủy | Khoản thanh toán đã bị hủy |

## 🔄 Migration

### File: `migration-add-payment-status.sql`

```sql
-- Tạo ENUM type
CREATE TYPE payment_record_status_type AS ENUM ('pending', 'completed', 'cancelled');

-- Thêm cột status
ALTER TABLE contract_payments 
ADD COLUMN status payment_record_status_type DEFAULT 'pending';

-- Update existing records
UPDATE contract_payments SET status = 'completed' WHERE status IS NULL;
```

## 📊 Database Schema

### Before:
```sql
CREATE TABLE contract_payments (
    id SERIAL PRIMARY KEY,
    contract_id INTEGER NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    method payment_method_type NOT NULL,
    note VARCHAR(500)
);
```

### After:
```sql
CREATE TABLE contract_payments (
    id SERIAL PRIMARY KEY,
    contract_id INTEGER NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    method payment_method_type NOT NULL,
    status payment_record_status_type DEFAULT 'pending',  -- NEW ⭐
    note VARCHAR(500)
);
```

## 💻 Code Changes

### 1. Entity Update

**File:** `src/entities/contract.entity.ts`

```typescript
export enum PaymentRecordStatusType {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}
```

**File:** `src/entities/contract-payment.entity.ts`

```typescript
@Column({
  type: 'enum',
  enum: PaymentRecordStatusType,
  enumName: 'payment_record_status_type',
  default: PaymentRecordStatusType.PENDING,
})
status: PaymentRecordStatusType;
```

### 2. DTO Update

**File:** `src/contracts/dto/create-payment.dto.ts`

```typescript
@ApiProperty({
  enum: PaymentRecordStatusType,
  required: false,
  default: PaymentRecordStatusType.PENDING,
  description: 'Status of the payment record',
})
@IsOptional()
@IsEnum(PaymentRecordStatusType)
status?: PaymentRecordStatusType;
```

## 🚀 Usage

### Create Payment with Status

```bash
POST /contracts/:id/payments
{
  "amount": 1000000,
  "method": "cash",
  "status": "pending"  // Optional, defaults to "pending"
}
```

### Update Payment Status

```typescript
// In service
await paymentsRepository.update(paymentId, { 
  status: PaymentRecordStatusType.COMPLETED 
});
```

## 📝 Notes

- **Default Value**: `pending` - Tất cả payment mới tạo sẽ có status `pending`
- **Existing Records**: Tất cả payment cũ sẽ được set thành `completed` (giả định đã được xử lý)
- **Contract Status vs Payment Status**:
  - `contract.payment_status`: Trạng thái tổng thể của hợp đồng (`pending`, `paid`, `partial`, `overdue`)
  - `contract_payment.status`: Trạng thái của từng khoản thanh toán cụ thể (`pending`, `completed`, `cancelled`)

## ✅ Migration Steps

1. **Run Migration:**
   ```bash
   psql -U your_user -d your_database -f Database/migration-add-payment-status.sql
   ```

2. **Or via Docker:**
   ```bash
   docker exec -i your_postgres_container psql -U postgres -d your_database < Database/migration-add-payment-status.sql
   ```

3. **Verify:**
   ```sql
   -- Check column exists
   \d contract_payments
   
   -- Check enum values
   SELECT enum_range(NULL::payment_record_status_type);
   
   -- Check existing data
   SELECT status, COUNT(*) FROM contract_payments GROUP BY status;
   ```

## 🔄 Rollback

Nếu cần rollback:

```sql
ALTER TABLE contract_payments DROP COLUMN IF EXISTS status;
DROP TYPE IF EXISTS payment_record_status_type;
```

## 📊 Example Queries

### Get all pending payments
```sql
SELECT * FROM contract_payments WHERE status = 'pending';
```

### Get completed payments for a contract
```sql
SELECT * FROM contract_payments 
WHERE contract_id = 1 AND status = 'completed';
```

### Count payments by status
```sql
SELECT status, COUNT(*) as count, SUM(amount) as total_amount
FROM contract_payments
GROUP BY status;
```

## ✅ Summary

- ✅ ENUM type `payment_record_status_type` created
- ✅ Column `status` added to `contract_payments` table
- ✅ Default value: `pending`
- ✅ Entity updated with `PaymentRecordStatusType` enum
- ✅ DTO updated to accept optional status
- ✅ Existing records set to `completed`

**Migration is ready to use!** 🎉
