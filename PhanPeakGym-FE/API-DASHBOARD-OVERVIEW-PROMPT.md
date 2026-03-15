# API Request: Dashboard Overview Data

## Mục đích
Tạo API endpoint để trả về dữ liệu tổng quan chung của hệ thống, phục vụ cho trang Dashboard (Tổng quan) chính.

## Endpoint đề xuất
```
GET /dashboard/overview
```

## Yêu cầu dữ liệu trả về

### 1. Thống kê tổng quan (Statistics Cards)
Cần 4 thẻ thống kê với giá trị hiện tại và phần trăm thay đổi so với tháng trước:

```json
{
  "total_members": {
    "value": 245,                        // Tổng số học viên hiện tại
    "change_percent": 12,               // % thay đổi so với tháng trước (dương = tăng, âm = giảm)
    "change_type": "increase",          // "increase" hoặc "decrease"
    "previous_value": 219               // Giá trị tháng trước (optional, để tính toán)
  },
  "total_contracts": {
    "value": 189,
    "change_percent": 8,
    "change_type": "increase",
    "previous_value": 175
  },
      "pending_payments_count": {
        "value": 15,                        // Số thanh toán công nợ (status = pending)
        "change_percent": -10,              // % thay đổi so với tháng trước
        "change_type": "decrease",          // "increase" = tăng công nợ, "decrease" = giảm công nợ
        "previous_value": 17                // Số công nợ tháng trước (optional)
      },
  "monthly_revenue": {
    "value": 125000000,                 // Doanh thu tháng này (VND)
    "change_percent": 15,
    "change_type": "increase",
    "previous_value": 108700000,        // Doanh thu tháng trước (VND)
    "formatted_value": "125M"           // Giá trị đã format (optional, để hiển thị)
  }
}
```

**Lưu ý:**
- `change_percent` luôn là số dương, `change_type` cho biết tăng hay giảm
- Hoặc có thể trả về `change_percent` có dấu (+/-) và không cần `change_type`
- `formatted_value` có thể được tính ở frontend nếu không có

### 2. Check-in mới gần đây (Recent Check-ins)
Danh sách các check-in mới nhất (giới hạn 5-10 bản ghi):

```json
{
  "recent_checkins": [
    {
      "id": 1,
      "client_id": 10,
      "client_name": "Nguyễn Văn A",
      "date": "2025-12-01T10:30:00.000Z",
      "weight": 75.5,                    // kg
      "height": 175,                     // cm
      "bmi": 24.7,                       // Đã tính sẵn
      "created_at": "2025-12-01T10:30:00.000Z"
    },
    {
      "id": 2,
      "client_id": 15,
      "client_name": "Trần Thị B",
      "date": "2025-12-01T14:20:00.000Z",
      "weight": 58.2,
      "height": 162,
      "bmi": 22.2,
      "created_at": "2025-12-01T14:20:00.000Z"
    }
    // ... tối đa 10 bản ghi
  ]
}
```

**Lưu ý:**
- Sắp xếp theo `created_at` hoặc `date` giảm dần (mới nhất trước)
- Chỉ lấy các check-in có đầy đủ thông tin (weight, height, bmi)
- Có thể giới hạn số lượng bằng query parameter `limit` (mặc định: 10)

### 3. Các thanh toán công nợ (Pending Payments)
Danh sách các thanh toán (payments) có status = "pending" được sắp xếp theo thời gian tạo cũ nhất (để xử lý công nợ lâu nhất trước):

```json
{
  "pending_payments": [
    {
      "id": 1,
      "contract_id": 5,
      "contract_number": "HD-2024-001",  // Số hợp đồng (optional)
      "client_id": 10,
      "client_name": "Nguyễn Văn A",
      "amount": 2000000,                 // Số tiền (VND)
      "method": "cash",                  // "cash" hoặc "bank_transfer"
      "status": "pending",               // Chỉ lấy status = "pending"
      "note": "Thanh toán đợt 1",        // Ghi chú (optional)
      "date": "2024-01-15T00:00:00.000Z", // Ngày thanh toán dự kiến
      "created_at": "2024-01-10T08:00:00.000Z", // Thời gian tạo (để sắp xếp)
      "days_overdue": 5                  // Số ngày quá hạn (tính từ date đến hiện tại, optional)
    },
    {
      "id": 2,
      "contract_id": 8,
      "contract_number": "HD-2024-002",
      "client_id": 15,
      "client_name": "Trần Thị B",
      "amount": 3500000,
      "method": "bank_transfer",
      "status": "pending",
      "note": null,
      "date": "2024-01-20T00:00:00.000Z",
      "created_at": "2024-01-12T10:30:00.000Z",
      "days_overdue": 0                  // Chưa quá hạn
    }
    // ... tối đa 10-15 bản ghi (công nợ cũ nhất)
  ]
}
```

**Lưu ý:**
- Sắp xếp theo `created_at` tăng dần (công nợ cũ nhất trước)
- Chỉ lấy các payment có `status = "pending"`
- `days_overdue` = số ngày từ `date` đến hiện tại (nếu `date` < today)
- Nếu `date` >= today thì `days_overdue` = 0 hoặc null
- Có thể giới hạn số lượng bằng query parameter `limit` (mặc định: 10-15)

## Response Format mẫu

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success",
  "data": {
    "statistics": {
      "total_members": {
        "value": 245,
        "change_percent": 12,
        "change_type": "increase",
        "previous_value": 219
      },
      "total_contracts": {
        "value": 189,
        "change_percent": 8,
        "change_type": "increase",
        "previous_value": 175
      },
      "pending_payments_count": {
        "value": 15,
        "change_percent": -10,
        "change_type": "decrease",
        "previous_value": 17
      },
      "monthly_revenue": {
        "value": 125000000,
        "change_percent": 15,
        "change_type": "increase",
        "previous_value": 108700000,
        "formatted_value": "125M"
      }
    },
    "recent_checkins": [
      {
        "id": 1,
        "client_id": 10,
        "client_name": "Nguyễn Văn A",
        "date": "2025-12-01T10:30:00.000Z",
        "weight": 75.5,
        "height": 175,
        "bmi": 24.7,
        "created_at": "2025-12-01T10:30:00.000Z"
      },
      {
        "id": 2,
        "client_id": 15,
        "client_name": "Trần Thị B",
        "date": "2025-12-01T14:20:00.000Z",
        "weight": 58.2,
        "height": 162,
        "bmi": 22.2,
        "created_at": "2025-12-01T14:20:00.000Z"
      }
    ],
    "pending_payments": [
      {
        "id": 1,
        "contract_id": 5,
        "contract_number": "HD-2024-001",
        "client_id": 10,
        "client_name": "Nguyễn Văn A",
        "amount": 2000000,
        "method": "cash",
        "status": "pending",
        "note": "Thanh toán đợt 1",
        "date": "2024-01-15T00:00:00.000Z",
        "created_at": "2024-01-10T08:00:00.000Z",
        "days_overdue": 5
      },
      {
        "id": 2,
        "contract_id": 8,
        "contract_number": "HD-2024-002",
        "client_id": 15,
        "client_name": "Trần Thị B",
        "amount": 3500000,
        "method": "bank_transfer",
        "status": "pending",
        "note": null,
        "date": "2024-01-20T00:00:00.000Z",
        "created_at": "2024-01-12T10:30:00.000Z",
        "days_overdue": 0
      }
    ]
  },
  "timestamp": "2026-01-19T08:00:00.000Z",
  "path": "/dashboard/overview"
}
```

## Query Parameters (Optional)

- `checkins_limit` (optional): Số lượng check-in mới nhất cần lấy (mặc định: 10, tối đa: 20)
- `pending_payments_limit` (optional): Số lượng công nợ cần lấy (mặc định: 10, tối đa: 20)

## Cách tính phần trăm thay đổi

```
change_percent = ((current_value - previous_value) / previous_value) * 100
```

Làm tròn đến số nguyên gần nhất.

## Edge Cases cần xử lý

1. **Không có dữ liệu tháng trước:**
   - `change_percent`: `0`
   - `change_type`: `"neutral"` hoặc `null`
   - `previous_value`: `null`

2. **Không có check-in nào:**
   - `recent_checkins`: mảng rỗng `[]`

3. **Không có công nợ nào:**
   - `pending_payments`: mảng rỗng `[]`
   - `pending_payments_count.value`: `0`

4. **Không có hợp đồng/học viên:**
   - `value`: `0`
   - `change_percent`: `0`

## Authentication
Endpoint yêu cầu authentication token trong header `Authorization`.

## Notes
- Tất cả dates nên trả về dưới dạng ISO 8601 string
- Số thực (float) nên được làm tròn đến 1-2 chữ số thập phân
- `monthly_revenue` tính theo tháng hiện tại (từ ngày 1 đến cuối tháng)
- `pending_payments_count` đếm tổng số payment có `status = "pending"`
- `total_members` đếm tổng số học viên đang active (không bị xóa, status = active)
- `total_contracts` đếm tổng số hợp đồng đang active hoặc tất cả (tùy business logic)
- `pending_payments` chỉ lấy các payment có `status = "pending"`, sắp xếp theo `created_at` tăng dần (cũ nhất trước)
- `days_overdue` = số ngày từ `date` đến hiện tại nếu `date` < today, ngược lại = 0
