# API Request: Revenue Data

## Mục đích
Tạo API endpoint để trả về dữ liệu doanh thu, phục vụ cho trang Doanh thu (Revenue) với các biểu đồ và thống kê chi tiết.

## Endpoint đề xuất
```
GET /revenue
```

## Query Parameters

### Bắt buộc:
- `time_filter` (string): Loại filter thời gian - `"day"` | `"week"` | `"month"` | `"year"`
- `start_date` (string): Ngày bắt đầu (ISO date string, format: `YYYY-MM-DD`)
- `end_date` (string): Ngày kết thúc (ISO date string, format: `YYYY-MM-DD`)

### Tùy chọn:
- `top_customers_limit` (number): Số lượng top khách hàng cần lấy (mặc định: 10, tối đa: 50)

## Yêu cầu dữ liệu trả về

### 1. Thống kê tổng quan (Statistics Cards)
4 thẻ thống kê với giá trị hiện tại và phần trăm thay đổi so với kỳ trước:

```json
{
  "statistics": {
    "total_revenue": {
      "value": 125000000,                 // Tổng doanh thu trong khoảng thời gian (VND)
      "change_percent": 15,               // % thay đổi so với kỳ trước (dương = tăng, âm = giảm)
      "change_type": "increase",          // "increase" hoặc "decrease"
      "previous_period_value": 108700000  // Doanh thu kỳ trước (VND, optional)
    },
    "total_contracts": {
      "value": 189,                       // Tổng số hợp đồng trong khoảng thời gian
      "change_percent": 8,
      "change_type": "increase",
      "previous_period_value": 175
    },
    "average_revenue": {
      "value": 4166667,                   // Doanh thu trung bình (tổng doanh thu / số ngày/tuần/tháng)
      "change_percent": 12,
      "change_type": "increase",
      "previous_period_value": 3716667
    },
    "growth_rate": {
      "value": 15.0,                      // Tỷ lệ tăng trưởng (%)
      "change_percent": 5,                 // So với kỳ trước
      "change_type": "increase",
      "previous_period_value": 10.0
    }
  }
}
```

**Lưu ý:**
- `change_percent` luôn là số dương, `change_type` cho biết tăng hay giảm
- `average_revenue` = `total_revenue` / số đơn vị thời gian trong khoảng (ví dụ: số ngày nếu filter = "day")
- Kỳ trước được tính dựa trên `time_filter`:
  - `day`: So sánh với cùng ngày hôm qua
  - `week`: So sánh với tuần trước
  - `month`: So sánh với tháng trước
  - `year`: So sánh với năm trước

### 2. Dữ liệu biểu đồ doanh thu theo thời gian (Revenue Time Series)
Dữ liệu để vẽ biểu đồ line chart, được nhóm theo `time_filter`:

```json
{
  "revenue_timeseries": [
    {
      "period": "2025-01-01",              // Ngày/tháng/tuần/năm tùy theo time_filter
      "label": "01/01",                    // Label để hiển thị trên biểu đồ (tùy theo time_filter)
      "amount": 3200000,                   // Doanh thu trong period này (VND)
      "contracts": 3                       // Số hợp đồng trong period này
    },
    {
      "period": "2025-01-02",
      "label": "02/01",
      "amount": 2800000,
      "contracts": 2
    },
    {
      "period": "2025-01-03",
      "label": "03/01",
      "amount": 4500000,
      "contracts": 4
    }
    // ... các period khác trong khoảng start_date đến end_date
  ]
}
```

**Lưu ý:**
- Sắp xếp theo `period` tăng dần (từ cũ đến mới)
- `label` format tùy theo `time_filter`:
  - `day`: "DD/MM" (ví dụ: "01/01", "15/01")
  - `week`: "Tuần X" (ví dụ: "Tuần 1", "Tuần 2")
  - `month`: "Tháng X" (ví dụ: "Tháng 1", "Tháng 2")
  - `year`: "Năm YYYY" (ví dụ: "Năm 2025")
- Nếu không có dữ liệu trong một period, vẫn trả về với `amount: 0` và `contracts: 0`
- `period` format:
  - `day`: `YYYY-MM-DD`
  - `week`: `YYYY-WW` (ví dụ: "2025-01" = tuần 1 năm 2025)
  - `month`: `YYYY-MM`
  - `year`: `YYYY`

### 3. Top khách hàng tiềm năng (Top Customers)
Danh sách khách hàng có doanh thu cao nhất trong khoảng thời gian:

```json
{
  "top_customers": [
    {
      "client_id": 10,
      "client_name": "Nguyễn Văn A",
      "total_revenue": 18500000,           // Tổng doanh thu từ khách hàng này (VND)
      "contracts_count": 3,                // Số hợp đồng
      "average_contract_value": 6166667   // Giá trị trung bình mỗi hợp đồng (VND)
    },
    {
      "client_id": 15,
      "client_name": "Trần Thị B",
      "total_revenue": 16200000,
      "contracts_count": 2,
      "average_contract_value": 8100000
    },
    {
      "client_id": 20,
      "client_name": "Lê Văn C",
      "total_revenue": 14800000,
      "contracts_count": 2,
      "average_contract_value": 7400000
    }
    // ... tối đa top_customers_limit bản ghi
  ]
}
```

**Lưu ý:**
- Sắp xếp theo `total_revenue` giảm dần (cao nhất trước)
- Chỉ tính các hợp đồng có payment status = "completed" hoặc "partial"
- `average_contract_value` = `total_revenue` / `contracts_count`
- Nếu khách hàng không có hợp đồng nào trong khoảng thời gian, không xuất hiện trong danh sách

## Response Format mẫu

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success",
  "data": {
    "statistics": {
      "total_revenue": {
        "value": 125000000,
        "change_percent": 15,
        "change_type": "increase",
        "previous_period_value": 108700000
      },
      "total_contracts": {
        "value": 189,
        "change_percent": 8,
        "change_type": "increase",
        "previous_period_value": 175
      },
      "average_revenue": {
        "value": 4166667,
        "change_percent": 12,
        "change_type": "increase",
        "previous_period_value": 3716667
      },
      "growth_rate": {
        "value": 15.0,
        "change_percent": 5,
        "change_type": "increase",
        "previous_period_value": 10.0
      }
    },
    "revenue_timeseries": [
      {
        "period": "2025-01-01",
        "label": "01/01",
        "amount": 3200000,
        "contracts": 3
      },
      {
        "period": "2025-01-02",
        "label": "02/01",
        "amount": 2800000,
        "contracts": 2
      }
      // ... các period khác
    ],
    "top_customers": [
      {
        "client_id": 10,
        "client_name": "Nguyễn Văn A",
        "total_revenue": 18500000,
        "contracts_count": 3,
        "average_contract_value": 6166667
      },
      {
        "client_id": 15,
        "client_name": "Trần Thị B",
        "total_revenue": 16200000,
        "contracts_count": 2,
        "average_contract_value": 8100000
      }
      // ... các khách hàng khác
    ]
  },
  "timestamp": "2026-01-19T08:00:00.000Z",
  "path": "/revenue?time_filter=day&start_date=2025-01-01&end_date=2025-01-31&top_customers_limit=10"
}
```

## Logic tính toán

### 1. Doanh thu (Revenue)
- Tính từ các **payments** có `status = "completed"` trong khoảng thời gian
- Chỉ tính các payment thuộc các hợp đồng active
- `amount` là tổng số tiền đã thanh toán (không phải giá trị hợp đồng)

### 2. Số hợp đồng (Contracts)
- Đếm số hợp đồng được tạo trong khoảng thời gian (dựa trên `created_at`)
- Hoặc đếm số hợp đồng có ít nhất 1 payment trong khoảng thời gian (tùy business logic)

### 3. Doanh thu trung bình (Average Revenue)
- `day` filter: `total_revenue` / số ngày trong khoảng
- `week` filter: `total_revenue` / số tuần trong khoảng
- `month` filter: `total_revenue` / số tháng trong khoảng
- `year` filter: `total_revenue` / số năm trong khoảng

### 4. Tỷ lệ tăng trưởng (Growth Rate)
- So sánh `total_revenue` kỳ hiện tại với kỳ trước
- `growth_rate` = ((revenue_current - revenue_previous) / revenue_previous) * 100

### 5. Kỳ trước (Previous Period)
- `day`: Cùng ngày hôm qua (nếu start_date = 2025-01-15, so sánh với 2025-01-14)
- `week`: Tuần trước (nếu tuần hiện tại là tuần 3, so sánh với tuần 2)
- `month`: Tháng trước (nếu tháng hiện tại là tháng 1, so sánh với tháng 12 năm trước)
- `year`: Năm trước (nếu năm hiện tại là 2025, so sánh với 2024)

### 6. Time Series Grouping
- `day`: Nhóm theo ngày (mỗi ngày 1 record)
- `week`: Nhóm theo tuần (từ thứ 2 đến chủ nhật, mỗi tuần 1 record)
- `month`: Nhóm theo tháng (mỗi tháng 1 record)
- `year`: Nhóm theo năm (mỗi năm 1 record)

## Edge Cases

1. **Không có dữ liệu trong khoảng thời gian:**
   - `statistics`: Tất cả giá trị = 0, `change_percent` = 0, `change_type` = "increase"
   - `revenue_timeseries`: Mảng rỗng `[]` hoặc mảng với các period có `amount: 0`
   - `top_customers`: Mảng rỗng `[]`

2. **Không có kỳ trước để so sánh:**
   - `change_percent`: `null` hoặc `0`
   - `change_type`: `null` hoặc `"increase"`
   - `previous_period_value`: `null` hoặc `0`

3. **Khoảng thời gian quá lớn:**
   - Nếu `time_filter = "day"` và khoảng thời gian > 365 ngày: Có thể trả về lỗi hoặc giới hạn số lượng
   - Nếu `time_filter = "week"` và khoảng thời gian > 52 tuần: Tương tự
   - Nếu `time_filter = "month"` và khoảng thời gian > 24 tháng: Tương tự

4. **Date range không hợp lệ:**
   - `start_date` > `end_date`: Trả về lỗi 400 Bad Request
   - `start_date` hoặc `end_date` không đúng format: Trả về lỗi 400 Bad Request

5. **Time filter không hợp lệ:**
   - Nếu `time_filter` không phải một trong: "day", "week", "month", "year": Trả về lỗi 400 Bad Request

## Performance Considerations

- Nên cache dữ liệu thống kê nếu có thể (đặc biệt là dữ liệu cũ)
- Nên sử dụng database indexes cho các trường: `created_at`, `date`, `status` trong bảng payments
- Nên giới hạn số lượng records trong `revenue_timeseries` (ví dụ: tối đa 365 records cho day filter)
- Nên sử dụng aggregation queries để tính toán thống kê thay vì query từng record

## Authentication & Authorization

- Endpoint yêu cầu authentication (Bearer token)
- Chỉ user có quyền xem doanh thu mới được truy cập (tùy theo role-based access control)
