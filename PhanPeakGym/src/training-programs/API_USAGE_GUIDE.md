# Hướng Dẫn Sử Dụng Training Programs API

## Tổng Quan

Có 2 cách để tạo lịch tập cho client:

1. **Tạo Program Trực Tiếp** - Tạo lịch tập riêng cho từng client
2. **Tạo Template và Clone** - Tạo template một lần, sau đó clone cho nhiều clients (Khuyến nghị)

---

## Cách 1: Tạo Program Trực Tiếp

### Flow:
```
1. Tạo Program
   ↓
2. Tạo Sections
   ↓
3. Tạo Items (Exercises)
```

### Ví Dụ:

#### Bước 1: Tạo Program
```bash
POST /training-programs
{
  "client_id": 1,
  "created_by": 1,
  "week": 1,
  "description": "Week 1 training program"
}
```
→ Lấy `program_id` từ response

#### Bước 2: Tạo Section
```bash
POST /training-programs/{program_id}/sections
{
  "section_name": "ARMS + ABS + CALFS",
  "day_of_week": "monday",
  "section_order": 1
}
```
→ Lấy `section_id` từ response

#### Bước 3: Thêm Exercises
```bash
POST /training-programs/sections/{section_id}/items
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

**Lặp lại bước 2-3 cho mỗi section và exercise.**

---

## Cách 2: Tạo Template và Clone (Khuyến nghị)

### Flow:
```
1. Tạo Template (1 lần)
   ↓
2. Tạo Template Sections
   ↓
3. Tạo Template Items
   ↓
4. Clone Template cho Clients (nhiều lần)
```

### Ví Dụ Chi Tiết:

#### Bước 1: Tạo Template
```bash
POST /training-programs/templates
{
  "name": "Week 1 - Beginner Program",
  "description": "Comprehensive beginner training program for week 1",
  "week": 1,
  "created_by": 1,
  "is_active": true
}
```

**Response:**
```json
{
  "id": 1,
  "name": "Week 1 - Beginner Program",
  "week": 1,
  "is_active": true,
  ...
}
```
→ Lưu `template_id = 1`

---

#### Bước 2: Tạo Template Sections

**Section 1: ARMS + ABS + CALFS**
```bash
POST /training-programs/templates/1/sections
{
  "section_name": "ARMS + ABS + CALFS",
  "day_of_week": "monday",
  "section_order": 1
}
```
→ Lưu `template_section_id = 1`

**Section 2: Push + Pull**
```bash
POST /training-programs/templates/1/sections
{
  "section_name": "Push + Pull",
  "day_of_week": "tuesday",
  "section_order": 2
}
```
→ Lưu `template_section_id = 2`

**Lặp lại cho các sections khác...**

---

#### Bước 3: Thêm Exercises vào Template Sections

**Thêm exercises vào Section 1 (ARMS + ABS + CALFS):**

```bash
# Exercise 1: Dumbell Hammer Curl
POST /training-programs/template-sections/1/items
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

# Exercise 2: Tricep Cable OHP
POST /training-programs/template-sections/1/items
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

# Exercise 3: Barbell Bicep Curl
POST /training-programs/template-sections/1/items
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

# ... thêm các exercises khác
```

**Lặp lại cho các sections khác...**

---

#### Bước 4: Clone Template cho Clients

Sau khi template đã hoàn chỉnh, bạn có thể clone cho nhiều clients:

**Clone cho Client 1:**
```bash
POST /training-programs/templates/1/clone
{
  "client_id": 1,
  "created_by": 1,
  "week": 1,
  "description": "Week 1 program for Client 1"
}
```

**Clone cho Client 2:**
```bash
POST /training-programs/templates/1/clone
{
  "client_id": 2,
  "created_by": 1,
  "week": 1,
  "description": "Week 1 program for Client 2"
}
```

**Response sẽ trả về program đã được tạo với tất cả sections và items.**

---

## So Sánh 2 Cách

| Tiêu Chí | Cách 1 (Trực Tiếp) | Cách 2 (Template) |
|----------|-------------------|-------------------|
| **Tái sử dụng** | ❌ Phải tạo lại mỗi lần | ✅ Tạo 1 lần, dùng nhiều lần |
| **Thời gian** | ⚠️ Lâu (tạo lại từ đầu) | ✅ Nhanh (chỉ cần clone) |
| **Customize** | ✅ Dễ customize ngay | ⚠️ Cần customize sau khi clone |
| **Phù hợp** | 1-2 clients | Nhiều clients cùng lịch tập |

---

## API Endpoints Tổng Hợp

### Training Programs (Cách 1)
- `POST /training-programs` - Tạo program
- `GET /training-programs` - Lấy tất cả programs
- `GET /training-programs/:id` - Lấy program chi tiết
- `PATCH /training-programs/:id` - Cập nhật program
- `DELETE /training-programs/:id` - Xóa program

### Program Sections
- `POST /training-programs/:id/sections` - Tạo section
- `GET /training-programs/:id/sections` - Lấy tất cả sections
- `GET /training-programs/sections/:sectionId` - Lấy section chi tiết
- `PATCH /training-programs/sections/:sectionId` - Cập nhật section
- `DELETE /training-programs/sections/:sectionId` - Xóa section

### Program Items
- `POST /training-programs/sections/:sectionId/items` - Tạo item
- `GET /training-programs/sections/:sectionId/items` - Lấy tất cả items
- `GET /training-programs/items/:itemId` - Lấy item chi tiết
- `PATCH /training-programs/items/:itemId` - Cập nhật item
- `DELETE /training-programs/items/:itemId` - Xóa item

### Templates (Cách 2 - Khuyến nghị)
- `POST /training-programs/templates` - Tạo template
- `GET /training-programs/templates?activeOnly=true` - Lấy tất cả templates
- `GET /training-programs/templates/:id` - Lấy template chi tiết
- `PATCH /training-programs/templates/:id` - Cập nhật template
- `DELETE /training-programs/templates/:id` - Xóa template
- `POST /training-programs/templates/:id/clone` - Clone template thành program

### Template Sections
- `POST /training-programs/templates/:id/sections` - Tạo template section
- `GET /training-programs/templates/:id/sections` - Lấy tất cả template sections
- `GET /training-programs/template-sections/:sectionId` - Lấy template section chi tiết
- `PATCH /training-programs/template-sections/:sectionId` - Cập nhật template section
- `DELETE /training-programs/template-sections/:sectionId` - Xóa template section

### Template Items
- `POST /training-programs/template-sections/:sectionId/items` - Tạo template item
- `GET /training-programs/template-sections/:sectionId/items` - Lấy tất cả template items
- `GET /training-programs/template-items/:itemId` - Lấy template item chi tiết
- `PATCH /training-programs/template-items/:itemId` - Cập nhật template item
- `DELETE /training-programs/template-items/:itemId` - Xóa template item

---

## Ví Dụ Hoàn Chỉnh: Tạo Template "Week 1 - NPI COACHING"

### Step 1: Tạo Template
```bash
curl -X POST http://localhost:3000/training-programs/templates \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Week 1 - NPI COACHING NATTY PHAN ANH",
    "description": "Week 1 comprehensive training program",
    "week": 1,
    "created_by": 1,
    "is_active": true
  }'
```
→ `template_id = 1`

### Step 2: Tạo 6 Sections

```bash
# Section 1: ARMS + ABS + CALFS
curl -X POST http://localhost:3000/training-programs/templates/1/sections \
  -H "Content-Type: application/json" \
  -d '{"section_name": "ARMS + ABS + CALFS", "day_of_week": "monday", "section_order": 1}'

# Section 2: Push + Pull
curl -X POST http://localhost:3000/training-programs/templates/1/sections \
  -H "Content-Type: application/json" \
  -d '{"section_name": "Push + Pull", "day_of_week": "tuesday", "section_order": 2}'

# Section 3: Glute and Hamstring
curl -X POST http://localhost:3000/training-programs/templates/1/sections \
  -H "Content-Type: application/json" \
  -d '{"section_name": "Glute and Hamstring", "day_of_week": "wednesday", "section_order": 3}'

# Section 4: PUSH
curl -X POST http://localhost:3000/training-programs/templates/1/sections \
  -H "Content-Type: application/json" \
  -d '{"section_name": "PUSH", "day_of_week": "thursday", "section_order": 4}'

# Section 5: LEG and TRAP
curl -X POST http://localhost:3000/training-programs/templates/1/sections \
  -H "Content-Type: application/json" \
  -d '{"section_name": "LEG and TRAP", "day_of_week": "friday", "section_order": 5}'

# Section 6: OFF DAY
curl -X POST http://localhost:3000/training-programs/templates/1/sections \
  -H "Content-Type: application/json" \
  -d '{"section_name": "OFF DAY", "day_of_week": "saturday", "section_order": 6}'
```

### Step 3: Thêm Exercises vào Section 1

```bash
# Dumbell Hammer Curl
curl -X POST http://localhost:3000/training-programs/template-sections/1/items \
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

# Tricep Cable OHP
curl -X POST http://localhost:3000/training-programs/template-sections/1/items \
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

# ... thêm các exercises khác
```

### Step 4: Clone Template cho Clients

```bash
# Clone cho Client 1
curl -X POST http://localhost:3000/training-programs/templates/1/clone \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": 1,
    "created_by": 1,
    "week": 1
  }'

# Clone cho Client 2
curl -X POST http://localhost:3000/training-programs/templates/1/clone \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": 2,
    "created_by": 1,
    "week": 1
  }'
```

---

## Xem Kết Quả

### Xem Template
```bash
GET /training-programs/templates/1
```

### Xem Program đã Clone
```bash
GET /training-programs/{program_id}
```

Response sẽ bao gồm:
- Thông tin program
- Tất cả sections với thứ tự
- Tất cả items trong mỗi section với thứ tự
- Thông tin exercise chi tiết

---

## Lưu Ý Quan Trọng

1. **Template chỉ cần tạo 1 lần** - Sau đó clone cho nhiều clients
2. **Program sau khi clone có thể customize** - Có thể thay đổi sets, reps, etc. cho từng client
3. **Template có thể inactive** - Set `is_active: false` để ẩn template
4. **Xóa template không ảnh hưởng programs đã clone** - Vì đã copy dữ liệu
5. **Thứ tự quan trọng** - `section_order` và `order` để sắp xếp đúng

---

## Best Practices

1. ✅ **Tạo templates cho các chương trình phổ biến** (Beginner, Intermediate, Advanced)
2. ✅ **Đặt tên template rõ ràng** (e.g., "Week 1 - Beginner", "Week 2 - Intermediate")
3. ✅ **Sử dụng `is_active` để quản lý** - Ẩn templates cũ, giữ templates mới
4. ✅ **Clone template thay vì tạo mới** - Tiết kiệm thời gian và đảm bảo consistency
5. ✅ **Customize program sau khi clone** - Điều chỉnh cho phù hợp với từng client

