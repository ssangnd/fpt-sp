# Training Program Templates - Database Design

## Vấn Đề Hiện Tại

Hiện tại `training_programs` có:
- `client_id NOT NULL` - Mỗi program chỉ gắn với 1 client
- Không có cách để tái sử dụng lịch tập cho nhiều clients

## Giải Pháp: Tách Templates và Instances

### Cấu Trúc Mới

```
training_program_templates (Template - không gắn client)
  └── training_program_template_sections
        └── training_program_template_items

training_programs (Instance - gắn với client cụ thể)
  └── training_program_sections
        └── training_program_items
```

### Option 1: Tách Hoàn Toàn (Recommended)

**Ưu điểm:**
- Template và instance tách biệt rõ ràng
- Có thể customize instance sau khi assign
- Dễ quản lý templates
- Có thể versioning templates

**Nhược điểm:**
- Phức tạp hơn
- Cần duplicate structure

### Option 2: Làm client_id NULLABLE + is_template

**Ưu điểm:**
- Đơn giản hơn
- Dùng chung structure

**Nhược điểm:**
- Logic phức tạp hơn (phải check is_template)
- Khó customize cho từng client

### Option 3: Template Reference (Hybrid)

**Ưu điểm:**
- Giữ structure hiện tại
- Thêm template_id vào training_programs
- Có thể clone từ template

**Nhược điểm:**
- Vẫn phải duplicate data khi assign

## Đề Xuất: Option 1 - Tách Hoàn Toàn

### Schema Design

```sql
-- ============================================
-- TRAINING_PROGRAM_TEMPLATES TABLE
-- ============================================
CREATE TABLE training_program_templates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    week INTEGER NOT NULL,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TRAINING_PROGRAM_TEMPLATE_SECTIONS TABLE
-- ============================================
CREATE TABLE training_program_template_sections (
    id SERIAL PRIMARY KEY,
    template_id INTEGER NOT NULL REFERENCES training_program_templates(id) ON DELETE CASCADE,
    section_name VARCHAR(200) NOT NULL,
    day_of_week day_of_week_type NOT NULL,
    section_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TRAINING_PROGRAM_TEMPLATE_ITEMS TABLE
-- ============================================
CREATE TABLE training_program_template_items (
    id SERIAL PRIMARY KEY,
    template_section_id INTEGER NOT NULL REFERENCES training_program_template_sections(id) ON DELETE CASCADE,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
    "order" INTEGER NOT NULL,
    sets INTEGER NOT NULL CHECK (sets > 0),
    reps VARCHAR(50) NOT NULL,
    rpe INTEGER CHECK (rpe >= 1 AND rpe <= 10),
    rir INTEGER,
    tempo VARCHAR(20),
    note TEXT,
    rest_seconds INTEGER DEFAULT 60 CHECK (rest_seconds >= 0)
);

-- ============================================
-- UPDATE TRAINING_PROGRAMS TABLE
-- ============================================
-- Thêm template_id để track xem program được tạo từ template nào
ALTER TABLE training_programs 
    ADD COLUMN template_id INTEGER REFERENCES training_program_templates(id) ON DELETE SET NULL;
```

### Flow Sử Dụng

1. **Tạo Template** (không gắn client)
   - Tạo template với sections và items
   - Template có thể được sử dụng lại

2. **Assign Template cho Client**
   - Clone template thành instance
   - Gắn với client_id
   - Có thể customize sau

3. **Customize Instance** (optional)
   - Có thể thay đổi sets, reps, etc. cho từng client

## API Flow

### Tạo Template
```
POST /training-program-templates
POST /training-program-templates/:id/sections
POST /training-program-templates/sections/:id/items
```

### Assign Template cho Client
```
POST /training-programs/from-template
{
  "template_id": 1,
  "client_id": 1,
  "week": 1
}
```

### Xem Templates
```
GET /training-program-templates
GET /training-program-templates/:id
```

