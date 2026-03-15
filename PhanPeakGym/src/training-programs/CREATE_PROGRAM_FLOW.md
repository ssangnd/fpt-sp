# Flow Tạo Lịch Tập Hoàn Chỉnh

## Tổng quan

Với cấu trúc mới, để tạo một lịch tập hoàn chỉnh, bạn cần thực hiện theo thứ tự:

1. **Tạo Training Program** (chương trình tập)
2. **Tạo Sections** (các buổi tập, ví dụ: "ARMS + ABS + CALFS", "Push + Pull")
3. **Tạo Items** (các bài tập trong mỗi section)

## Flow Chi Tiết

### Bước 1: Tạo Training Program

Tạo chương trình tập cho client với thông tin cơ bản.

**Endpoint:** `POST /training-programs`

**Request:**
```json
{
  "client_id": 1,
  "created_by": 1,
  "week": 1,
  "description": "Week 1 training program for client"
}
```

**Response:**
```json
{
  "id": 1,
  "client_id": 1,
  "created_by": 1,
  "week": 1,
  "description": "Week 1 training program for client",
  "created_at": "2024-01-01T00:00:00.000Z",
  "updated_at": "2024-01-01T00:00:00.000Z"
}
```

**Lưu `program_id` từ response để dùng cho các bước tiếp theo.**

---

### Bước 2: Tạo Sections

Tạo các buổi tập (sections) cho chương trình. Mỗi section đại diện cho một buổi tập trong tuần.

**Endpoint:** `POST /training-programs/:program_id/sections`

**Ví dụ tạo section "ARMS + ABS + CALFS":**

```json
POST /training-programs/1/sections
{
  "section_name": "ARMS + ABS + CALFS",
  "day_of_week": "monday",
  "section_order": 1
}
```

**Ví dụ tạo section "Push + Pull":**

```json
POST /training-programs/1/sections
{
  "section_name": "Push + Pull",
  "day_of_week": "tuesday",
  "section_order": 2
}
```

**Ví dụ tạo section "Glute and Hamstring":**

```json
POST /training-programs/1/sections
{
  "section_name": "Glute and Hamstring",
  "day_of_week": "wednesday",
  "section_order": 3
}
```

**Response:**
```json
{
  "id": 1,
  "program_id": 1,
  "section_name": "ARMS + ABS + CALFS",
  "day_of_week": "monday",
  "section_order": 1,
  "created_at": "2024-01-01T00:00:00.000Z"
}
```

**Lưu `section_id` từ response để dùng cho bước 3.**

---

### Bước 3: Tạo Items (Exercises) cho mỗi Section

Thêm các bài tập vào từng section. Mỗi item là một bài tập với thông tin chi tiết.

**Endpoint:** `POST /training-programs/sections/:section_id/items`

**Ví dụ: Thêm bài tập "Dumbell Hammer Curl" vào section "ARMS + ABS + CALFS":**

```json
POST /training-programs/sections/1/items
{
  "exercise_id": 5,
  "order": 1,
  "sets": 2,
  "reps": "10-12",
  "rpe": 9,
  "rir": 1,
  "tempo": "2.0.1.0",
  "note": "Single",
  "rest_seconds": 60
}
```

**Ví dụ: Thêm bài tập "Tricep Cable OHP":**

```json
POST /training-programs/sections/1/items
{
  "exercise_id": 8,
  "order": 2,
  "sets": 2,
  "reps": "10-12",
  "rpe": 9,
  "rir": 1,
  "tempo": "2.0.1.0",
  "rest_seconds": 60
}
```

**Ví dụ: Thêm bài tập "Barbell Bicep Curl":**

```json
POST /training-programs/sections/1/items
{
  "exercise_id": 12,
  "order": 3,
  "sets": 2,
  "reps": "6-8",
  "rpe": 9,
  "rir": 1,
  "tempo": "2.0.1.0",
  "rest_seconds": 60
}
```

**Response:**
```json
{
  "id": 1,
  "section_id": 1,
  "exercise_id": 5,
  "order": 1,
  "sets": 2,
  "reps": "10-12",
  "rpe": 9,
  "rir": 1,
  "tempo": "2.0.1.0",
  "note": "Single",
  "rest_seconds": 60
}
```

---

## Ví Dụ Hoàn Chỉnh: Tạo Lịch Tập Week 1

### Step 1: Tạo Program
```bash
curl -X POST http://localhost:3000/training-programs \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": 1,
    "created_by": 1,
    "week": 1,
    "description": "Week 1 - NPI COACHING NATTY PHAN ANH"
  }'
```

**Response:** `program_id = 1`

---

### Step 2: Tạo Sections

**Section 1: ARMS + ABS + CALFS**
```bash
curl -X POST http://localhost:3000/training-programs/1/sections \
  -H "Content-Type: application/json" \
  -d '{
    "section_name": "ARMS + ABS + CALFS",
    "day_of_week": "monday",
    "section_order": 1
  }'
```
**Response:** `section_id = 1`

**Section 2: Push + Pull**
```bash
curl -X POST http://localhost:3000/training-programs/1/sections \
  -H "Content-Type: application/json" \
  -d '{
    "section_name": "Push + Pull",
    "day_of_week": "tuesday",
    "section_order": 2
  }'
```
**Response:** `section_id = 2`

**Section 3: Glute and Hamstring**
```bash
curl -X POST http://localhost:3000/training-programs/1/sections \
  -H "Content-Type: application/json" \
  -d '{
    "section_name": "Glute and Hamstring",
    "day_of_week": "wednesday",
    "section_order": 3
  }'
```
**Response:** `section_id = 3`

**Section 4: PUSH**
```bash
curl -X POST http://localhost:3000/training-programs/1/sections \
  -H "Content-Type: application/json" \
  -d '{
    "section_name": "PUSH",
    "day_of_week": "thursday",
    "section_order": 4
  }'
```
**Response:** `section_id = 4`

**Section 5: LEG and TRAP**
```bash
curl -X POST http://localhost:3000/training-programs/1/sections \
  -H "Content-Type: application/json" \
  -d '{
    "section_name": "LEG and TRAP",
    "day_of_week": "friday",
    "section_order": 5
  }'
```
**Response:** `section_id = 5`

**Section 6: OFF DAY**
```bash
curl -X POST http://localhost:3000/training-programs/1/sections \
  -H "Content-Type: application/json" \
  -d '{
    "section_name": "OFF DAY",
    "day_of_week": "saturday",
    "section_order": 6
  }'
```
**Response:** `section_id = 6`

---

### Step 3: Thêm Exercises vào Section 1 (ARMS + ABS + CALFS)

```bash
# 1. Dumbell Hammer Curl
curl -X POST http://localhost:3000/training-programs/sections/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "exercise_id": 5,
    "order": 1,
    "sets": 2,
    "reps": "10-12",
    "rpe": 9,
    "rir": 1,
    "tempo": "2.0.1.0",
    "note": "Single",
    "rest_seconds": 60
  }'

# 2. Tricep Cable OHP
curl -X POST http://localhost:3000/training-programs/sections/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "exercise_id": 8,
    "order": 2,
    "sets": 2,
    "reps": "10-12",
    "rpe": 9,
    "rir": 1,
    "tempo": "2.0.1.0",
    "rest_seconds": 60
  }'

# 3. Barbell Bicep Curl
curl -X POST http://localhost:3000/training-programs/sections/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "exercise_id": 12,
    "order": 3,
    "sets": 2,
    "reps": "6-8",
    "rpe": 9,
    "rir": 1,
    "tempo": "2.0.1.0",
    "rest_seconds": 60
  }'

# 4. Tricep Machine Pushdown
curl -X POST http://localhost:3000/training-programs/sections/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "exercise_id": 15,
    "order": 4,
    "sets": 2,
    "reps": "6-8",
    "rpe": 9,
    "rir": 1,
    "tempo": "2.0.1.0",
    "rest_seconds": 60
  }'

# 5. Abs Crunch Machine
curl -X POST http://localhost:3000/training-programs/sections/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "exercise_id": 20,
    "order": 5,
    "sets": 3,
    "reps": "10-12",
    "rpe": 9,
    "rir": 1,
    "tempo": "2.0.1.0",
    "rest_seconds": 60
  }'

# 6. Oblique Cable
curl -X POST http://localhost:3000/training-programs/sections/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "exercise_id": 22,
    "order": 6,
    "sets": 3,
    "reps": "10-12",
    "rpe": 9,
    "rir": 1,
    "tempo": "2.0.1.0",
    "note": "Single",
    "rest_seconds": 60
  }'

# 7. Seated Calves
curl -X POST http://localhost:3000/training-programs/sections/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "exercise_id": 25,
    "order": 7,
    "sets": 3,
    "reps": "10-12",
    "rpe": 9,
    "rir": 1,
    "tempo": "2.0.1.0",
    "rest_seconds": 60
  }'
```

---

## Xem Lịch Tập Hoàn Chỉnh

Sau khi tạo xong, bạn có thể xem toàn bộ lịch tập:

**Endpoint:** `GET /training-programs/:id`

```bash
curl -X GET http://localhost:3000/training-programs/1
```

**Response sẽ bao gồm:**
- Thông tin program
- Tất cả sections với thứ tự
- Tất cả items trong mỗi section với thứ tự

```json
{
  "id": 1,
  "client_id": 1,
  "week": 1,
  "description": "Week 1 - NPI COACHING NATTY PHAN ANH",
  "sections": [
    {
      "id": 1,
      "section_name": "ARMS + ABS + CALFS",
      "day_of_week": "monday",
      "section_order": 1,
      "items": [
        {
          "id": 1,
          "order": 1,
          "sets": 2,
          "reps": "10-12",
          "rpe": 9,
          "rir": 1,
          "tempo": "2.0.1.0",
          "note": "Single",
          "exercise": {
            "id": 5,
            "name": { "en": "Dumbell Hammer Curl", "vi": "Cuốn tạ đơn Hammer" }
          }
        },
        // ... more items
      ]
    },
    // ... more sections
  ]
}
```

---

## Lưu Ý

1. **Thứ tự quan trọng:**
   - `section_order`: Thứ tự section trong tuần
   - `order`: Thứ tự exercise trong section

2. **Các field tùy chọn:**
   - `rpe`, `rir`, `tempo`, `note` là optional
   - Nếu không có, có thể bỏ qua hoặc để `null`

3. **Exercise ID:**
   - Cần có sẵn exercises trong database
   - Sử dụng `GET /exercises` để xem danh sách exercises

4. **Day of Week:**
   - Phải là một trong: `monday`, `tuesday`, `wednesday`, `thursday`, `friday`, `saturday`, `sunday`

---

## API Endpoints Tổng Hợp

### Programs
- `POST /training-programs` - Tạo program
- `GET /training-programs` - Lấy tất cả programs
- `GET /training-programs/:id` - Lấy program chi tiết
- `PATCH /training-programs/:id` - Cập nhật program
- `DELETE /training-programs/:id` - Xóa program

### Sections
- `POST /training-programs/:id/sections` - Tạo section
- `GET /training-programs/:id/sections` - Lấy tất cả sections của program
- `GET /training-programs/sections/:sectionId` - Lấy section chi tiết
- `PATCH /training-programs/sections/:sectionId` - Cập nhật section
- `DELETE /training-programs/sections/:sectionId` - Xóa section

### Items
- `POST /training-programs/sections/:sectionId/items` - Tạo item
- `GET /training-programs/sections/:sectionId/items` - Lấy tất cả items của section
- `GET /training-programs/items/:itemId` - Lấy item chi tiết
- `PATCH /training-programs/items/:itemId` - Cập nhật item
- `DELETE /training-programs/items/:itemId` - Xóa item

