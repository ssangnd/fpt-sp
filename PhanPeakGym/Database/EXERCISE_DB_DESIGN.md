# Thiết Kế Database Tối Ưu Cho Exercises

## Tổng Quan

Thiết kế này tối ưu hóa cấu trúc database cho phần exercises với các yêu cầu:
- **Phân loại theo loại** (strength, core, cardio, etc.)
- **Độ khó** (beginner, intermediate, advanced)
- **Nhóm cơ** (nhiều nhóm cơ cho mỗi exercise)

## Cấu Trúc Database

### 1. Bảng `exercise_categories`
Lưu trữ các loại bài tập với hỗ trợ đa ngôn ngữ.

**Cấu trúc:**
- `id`: Primary key
- `code`: Mã định danh duy nhất (ví dụ: 'strength', 'core')
- `name`: JSONB chứa tên đa ngôn ngữ `{"en": "Strength", "vi": "Sức mạnh"}`
- `icon`: Icon identifier (optional)
- `created_at`, `updated_at`: Timestamps

**Lợi ích:**
- Dễ dàng thêm/sửa/xóa categories
- Hỗ trợ đa ngôn ngữ
- Có thể mở rộng thêm metadata (icon, color, etc.)

### 2. Bảng `muscle_groups`
Lưu trữ các nhóm cơ với hỗ trợ đa ngôn ngữ.

**Cấu trúc:**
- `id`: Primary key
- `code`: Mã định danh duy nhất (ví dụ: 'chest', 'back')
- `name`: JSONB chứa tên đa ngôn ngữ
- `icon`: Icon identifier (optional)
- `created_at`, `updated_at`: Timestamps

**Lợi ích:**
- Chuẩn hóa dữ liệu nhóm cơ
- Hỗ trợ đa ngôn ngữ
- Dễ dàng query và filter

### 3. Bảng `exercises` (Đã cập nhật)
Bảng chính lưu trữ thông tin bài tập.

**Các trường mới:**
- `category_id`: Foreign key đến `exercise_categories`
- `difficulty`: ENUM ('beginner', 'intermediate', 'advanced')
- `updated_at`: Timestamp (mới thêm)

**Lưu ý:**
- Trường `muscle_group` (JSONB) được giữ lại để tương thích ngược
- Có thể xóa sau khi migrate dữ liệu sang cấu trúc mới

### 4. Bảng `exercise_muscle_groups` (Many-to-Many)
Bảng junction để liên kết exercises với muscle groups.

**Cấu trúc:**
- `id`: Primary key
- `exercise_id`: Foreign key đến `exercises`
- `muscle_group_id`: Foreign key đến `muscle_groups`
- `is_primary`: Boolean - đánh dấu nhóm cơ chính
- `created_at`: Timestamp
- UNIQUE constraint trên (exercise_id, muscle_group_id)

**Lợi ích:**
- Một exercise có thể có nhiều nhóm cơ
- Phân biệt nhóm cơ chính và phụ
- Tránh duplicate associations

## ENUM Types

### `exercise_difficulty_level`
```sql
CREATE TYPE exercise_difficulty_level AS ENUM (
    'beginner',
    'intermediate', 
    'advanced'
);
```

## Indexes

Để tối ưu hiệu suất query, các indexes sau được tạo:

```sql
-- Exercise categories
CREATE INDEX idx_exercise_categories_code ON exercise_categories(code);

-- Muscle groups
CREATE INDEX idx_muscle_groups_code ON muscle_groups(code);

-- Exercises
CREATE INDEX idx_exercises_category_id ON exercises(category_id);
CREATE INDEX idx_exercises_difficulty ON exercises(difficulty);

-- Exercise muscle groups
CREATE INDEX idx_exercise_muscle_groups_exercise_id ON exercise_muscle_groups(exercise_id);
CREATE INDEX idx_exercise_muscle_groups_muscle_group_id ON exercise_muscle_groups(muscle_group_id);
CREATE INDEX idx_exercise_muscle_groups_primary ON exercise_muscle_groups(exercise_id, is_primary) WHERE is_primary = TRUE;
```

## Dữ Liệu Mặc Định

### Exercise Categories
- strength (Sức mạnh)
- core (Cốt lõi)
- cardio (Tim mạch)
- flexibility (Linh hoạt)
- balance (Cân bằng)
- endurance (Sức bền)
- plyometric
- mobility (Di động)

### Muscle Groups
- chest (Ngực)
- back (Lưng)
- shoulders (Vai)
- biceps (Cơ tay trước)
- triceps (Cơ tay sau)
- forearms (Cẳng tay)
- abs (Bụng)
- obliques (Cơ xiên)
- quadriceps (Cơ đùi trước)
- hamstrings (Cơ đùi sau)
- glutes (Mông)
- calves (Bắp chân)
- full_body (Toàn thân)
- lower_back (Lưng dưới)
- traps (Cơ cầu vai)
- lats (Cơ xô)

## Ví Dụ Query

### 1. Lấy tất cả exercises theo category
```sql
SELECT e.*, ec.name as category_name
FROM exercises e
LEFT JOIN exercise_categories ec ON e.category_id = ec.id
WHERE ec.code = 'strength';
```

### 2. Lấy exercises theo difficulty
```sql
SELECT * FROM exercises
WHERE difficulty = 'beginner';
```

### 3. Lấy exercises với các nhóm cơ
```sql
SELECT 
    e.id,
    e.name,
    json_agg(
        json_build_object(
            'id', mg.id,
            'code', mg.code,
            'name', mg.name,
            'is_primary', emg.is_primary
        )
    ) as muscle_groups
FROM exercises e
LEFT JOIN exercise_muscle_groups emg ON e.id = emg.exercise_id
LEFT JOIN muscle_groups mg ON emg.muscle_group_id = mg.id
WHERE e.id = 1
GROUP BY e.id, e.name;
```

### 4. Tìm exercises theo nhóm cơ
```sql
SELECT DISTINCT e.*
FROM exercises e
INNER JOIN exercise_muscle_groups emg ON e.id = emg.exercise_id
INNER JOIN muscle_groups mg ON emg.muscle_group_id = mg.id
WHERE mg.code = 'chest';
```

### 5. Tìm exercises với nhiều điều kiện
```sql
SELECT e.*, ec.name as category_name
FROM exercises e
LEFT JOIN exercise_categories ec ON e.category_id = ec.id
INNER JOIN exercise_muscle_groups emg ON e.id = emg.exercise_id
INNER JOIN muscle_groups mg ON emg.muscle_group_id = mg.id
WHERE ec.code = 'strength'
  AND e.difficulty = 'intermediate'
  AND mg.code IN ('chest', 'shoulders');
```

## Migration

### Chạy Migration
```bash
# Chạy migration file
psql -U your_user -d your_database -f Database/migration-exercises-optimized.sql

# Hoặc chạy schema mới
psql -U your_user -d your_database -f Database/schema.sql
```

### Migrate Dữ Liệu Cũ

Nếu bạn có dữ liệu cũ trong trường `muscle_group` (JSONB), bạn cần migrate:

```sql
-- Ví dụ: Migrate muscle_group từ JSONB sang bảng mới
-- (Cần customize theo cấu trúc dữ liệu thực tế của bạn)
DO $$
DECLARE
    exercise_record RECORD;
    muscle_code TEXT;
    muscle_group_id INT;
BEGIN
    FOR exercise_record IN SELECT id, muscle_group FROM exercises WHERE muscle_group IS NOT NULL
    LOOP
        -- Parse và match với muscle_groups table
        -- Ví dụ: nếu muscle_group chứa "chest" trong JSONB
        -- Thực hiện logic mapping ở đây
        
        -- INSERT INTO exercise_muscle_groups (exercise_id, muscle_group_id, is_primary)
        -- VALUES (exercise_record.id, muscle_group_id, TRUE);
    END LOOP;
END $$;
```

## Lợi Ích Của Thiết Kế Này

1. **Normalization**: Dữ liệu được chuẩn hóa, giảm redundancy
2. **Flexibility**: Dễ dàng thêm categories và muscle groups mới
3. **Scalability**: Hỗ trợ nhiều nhóm cơ cho mỗi exercise
4. **Performance**: Indexes tối ưu cho các query phổ biến
5. **Multi-language**: Hỗ trợ đa ngôn ngữ cho categories và muscle groups
6. **Query Power**: Dễ dàng filter và search theo nhiều tiêu chí
7. **Data Integrity**: Foreign keys và constraints đảm bảo tính toàn vẹn dữ liệu

## TypeORM Entities

Các entity đã được tạo:
- `ExerciseCategory` - `/src/entities/exercise-category.entity.ts`
- `MuscleGroup` - `/src/entities/muscle-group.entity.ts`
- `ExerciseMuscleGroup` - `/src/entities/exercise-muscle-group.entity.ts`
- `Exercise` - Đã cập nhật với các quan hệ mới

## Lưu Ý

1. Trường `muscle_group` (JSONB) trong bảng `exercises` được giữ lại để tương thích ngược
2. Sau khi migrate dữ liệu, có thể xóa trường này:
   ```sql
   ALTER TABLE exercises DROP COLUMN muscle_group;
   ```
3. Đảm bảo cập nhật TypeORM entities trong code để sử dụng các quan hệ mới
4. Cập nhật services và controllers để sử dụng cấu trúc mới

