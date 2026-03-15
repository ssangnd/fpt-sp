# 🔧 Contract API - Date Format & Validation Fix

## ❌ Lỗi Trước Đó

```json
{
  "message": "Xác thực thất bại",
  "details": [
    "start_date must be a Date instance",
    "end_date must be a Date instance"
  ]
}
```

**Nguyên nhân:**
- DTO dùng `@IsDate()` nhưng không có `@Type(() => Date)` transformer
- Swagger gửi string date nhưng DTO expect Date instance

---

## ✅ Đã Sửa

### 1. Thêm Date Transformer
```typescript
@Type(() => Date)  // ← Transform string → Date
@IsDate()
start_date: Date;
```

### 2. Update Swagger Examples
```typescript
@ApiProperty({ 
  description: 'Contract start date (YYYY-MM-DD or ISO format)',
  example: '2024-01-01',  // ← Clear format
  type: String,
})
```

---

## ✅ Cách Dùng Đúng

### Request Body
```json
{
  "client_id": 1,
  "package_id": 1,
  "start_date": "2024-01-01",
  "end_date": "2024-03-01",
  "total_price": 2000000,
  "payment_status": "pending",
  "payment_method": "cash",
  "created_by": 1,
  "note": "First contract"
}
```

**⚠️ Lưu Ý:**
- ✅ `start_date`: `"2024-01-01"` (YYYY-MM-DD)
- ✅ `end_date`: `"2024-03-01"`
- ✅ `created_by`: **Phải là user ID hợp lệ** (1, 2, 3, ...) không được 0
- ✅ `total_price`: Number (không có dấu ngoặc)

---

## 📝 Date Format Support

Backend accept cả 2 format:

### Format 1: YYYY-MM-DD (Khuyến Nghị)
```json
{
  "start_date": "2024-01-01",
  "end_date": "2024-03-01"
}
```

### Format 2: ISO 8601
```json
{
  "start_date": "2024-01-01T00:00:00.000Z",
  "end_date": "2024-03-01T00:00:00.000Z"
}
```

---

## 🔑 created_by Field

### Vấn Đề: created_by = 0
```json
{
  "created_by": 0  // ❌ Invalid - không có user ID = 0
}
```

### Giải Pháp 1: Dùng Admin User ID
```json
{
  "created_by": 1  // ✅ Admin user (từ database)
}
```

### Giải Pháp 2: Get From Auth Token (Recommended)

Nếu dùng JWT auth, có thể lấy user ID từ token:

```typescript
// In controller
@Post()
@UseGuards(JwtAuthGuard)
create(
  @Body() createContractDto: CreateContractDto,
  @CurrentUser() user: any,  // From JWT token
) {
  // Override created_by with authenticated user
  return this.contractsService.create({
    ...createContractDto,
    created_by: user.id,
  });
}
```

### Giải Pháp 3: Default Value

Check user_id trong database:
```sql
SELECT id, full_name, role FROM users;
```

Dùng ID của admin/manager user.

---

## 🧪 Test Trên Swagger

### Bước 1: Get User ID
```bash
GET /users
# Lấy ID của admin hoặc PT user
```

### Bước 2: Create Contract
```json
{
  "client_id": 1,
  "package_id": 1,
  "start_date": "2024-01-01",
  "end_date": "2024-03-01",
  "total_price": 2000000,
  "payment_status": "pending",
  "payment_method": "cash",
  "created_by": 1,  // ← Use real user ID
  "note": "Test contract"
}
```

### Expected Response
```json
{
  "id": 1,
  "client_id": 1,
  "package_id": 1,
  "start_date": "2024-01-01T00:00:00.000Z",
  "end_date": "2024-03-01T00:00:00.000Z",
  "total_price": 2000000,
  "payment_status": "pending",
  "payment_method": "cash",
  "created_by": 1,
  "note": "Test contract",
  "created_at": "2024-01-09T18:40:00.000Z",
  "updated_at": "2024-01-09T18:40:00.000Z",
  "client": {...},
  "package": {...},
  "created_by_user": {...}
}
```

---

## 💡 Cải Tiến Cho Admin (Optional)

Nếu muốn admin có thể tạo contract mà không cần truyền `created_by`, có thể:

### Option 1: Get From Auth Token

```typescript
// contracts.controller.ts
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Post()
@UseGuards(JwtAuthGuard)  // Require authentication
create(
  @Body() createContractDto: CreateContractDto,
  @CurrentUser() user: any,  // From JWT
) {
  return this.contractsService.create({
    ...createContractDto,
    created_by: createContractDto.created_by || user.id,  // Default to current user
  });
}
```

### Option 2: Make created_by Optional

```typescript
// create-contract.dto.ts
@ApiProperty({ 
  description: 'User ID (optional, defaults to authenticated user)',
  required: false,
  example: 1,
})
@IsOptional()
@IsNumber()
created_by?: number;
```

Rồi trong service:
```typescript
// contracts.service.ts
async create(createContractDto: CreateContractDto, userId?: number) {
  const contract = this.contractsRepository.create({
    ...createContractDto,
    created_by: createContractDto.created_by || userId,
  });
  return this.contractsRepository.save(contract);
}
```

---

## 📋 Valid Examples

### Example 1: Basic Contract
```json
{
  "client_id": 1,
  "package_id": 1,
  "start_date": "2024-01-01",
  "end_date": "2024-03-01",
  "total_price": 2000000,
  "created_by": 1
}
```

### Example 2: With Payment Details
```json
{
  "client_id": 2,
  "package_id": 2,
  "start_date": "2024-01-15",
  "end_date": "2024-03-15",
  "total_price": 3500000,
  "payment_status": "paid",
  "payment_method": "bank_transfer",
  "created_by": 3,
  "note": "Premium package for Tran Thi B"
}
```

### Example 3: Partial Payment
```json
{
  "client_id": 3,
  "package_id": 3,
  "start_date": "2024-02-01",
  "end_date": "2024-05-01",
  "total_price": 4800000,
  "payment_status": "partial",
  "payment_method": "cash",
  "created_by": 1,
  "note": "Paid 2,000,000 VND upfront"
}
```

---

## 🎯 Quick Fix Summary

### Date Fields
- ✅ Add `@Type(() => Date)` to transform string → Date
- ✅ Update Swagger examples to clear format
- ✅ Accept both YYYY-MM-DD and ISO format

### created_by Field
- ⚠️ **Must be valid user ID** (check users table)
- ⚠️ Cannot be 0
- 💡 Future: Get from auth token automatically

---

## 🧪 Test Commands

### Get Users First
```bash
curl http://localhost:3000/users
# Output: [{"id": 1, "full_name": "Admin", ...}]
```

### Create Contract (Fixed)
```bash
curl -X POST http://localhost:3000/contracts \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": 1,
    "package_id": 1,
    "start_date": "2024-01-01",
    "end_date": "2024-03-01",
    "total_price": 2000000,
    "payment_status": "pending",
    "payment_method": "cash",
    "created_by": 1,
    "note": "Test contract"
  }'
```

---

## ✅ Status

- [x] Fixed date validation
- [x] Updated Swagger examples
- [x] Clear documentation
- [x] Build successful
- [ ] Add auth integration (optional)

---

**🎉 Contract API đã sửa xong! Test lại trên Swagger UI nhé!** 🚀

