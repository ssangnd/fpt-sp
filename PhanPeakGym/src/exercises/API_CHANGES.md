# Thay Đổi API Exercises

## Tổng Quan

API đã được cập nhật để hỗ trợ cấu trúc database mới với:
- **Exercise Categories** (Phân loại bài tập)
- **Difficulty Levels** (Độ khó)
- **Muscle Groups** (Nhóm cơ) - hỗ trợ nhiều nhóm cơ cho mỗi exercise

## Các Thay Đổi Chính

### 1. DTOs (Data Transfer Objects)

#### `CreateExerciseDto` - Đã cập nhật

**Các trường mới:**
- `category_id?: number` - ID của category (strength, core, cardio, etc.)
- `difficulty?: ExerciseDifficultyLevel` - Độ khó (beginner, intermediate, advanced)
- `muscle_group_ids?: number[]` - Mảng ID các nhóm cơ (đơn giản)
- `muscle_groups?: MuscleGroupAssignmentDto[]` - Mảng nhóm cơ với flag is_primary

**Ví dụ request:**
```json
{
  "name": {
    "en": "Bench Press",
    "vi": "Đẩy ngực"
  },
  "category_id": 1,
  "difficulty": "intermediate",
  "muscle_groups": [
    { "id": 1, "is_primary": true },   // Chest - primary
    { "id": 3, "is_primary": false }   // Shoulders - secondary
  ],
  "description": {
    "en": "Classic chest exercise",
    "vi": "Bài tập ngực cổ điển"
  }
}
```

**Hoặc sử dụng muscle_group_ids đơn giản:**
```json
{
  "name": {
    "en": "Bench Press",
    "vi": "Đẩy ngực"
  },
  "category_id": 1,
  "difficulty": "intermediate",
  "muscle_group_ids": [1, 3]
}
```

#### `UpdateExerciseDto` - Kế thừa từ CreateExerciseDto

Tất cả các trường đều optional, có thể cập nhật từng phần.

### 2. Service Methods

#### `create(createExerciseDto: CreateExerciseDto)`
- Validate category nếu có
- Validate muscle groups nếu có
- Tự động tạo associations với muscle groups
- Trả về exercise với đầy đủ relations

#### `findAll(filters?)`
- Hỗ trợ filter theo:
  - `category_id`: Lọc theo category
  - `difficulty`: Lọc theo độ khó
  - `muscle_group_id`: Lọc theo nhóm cơ
- Tự động load relations (category, muscle_groups)

#### `findOne(id: number)`
- Load đầy đủ relations
- Throw NotFoundException nếu không tìm thấy

#### `update(id: number, updateExerciseDto: UpdateExerciseDto)`
- Validate category nếu có
- Cập nhật muscle groups nếu có
- Hỗ trợ xóa muscle groups (gửi mảng rỗng)

### 3. Controller Endpoints

#### `GET /exercises` - Đã cập nhật

**Query Parameters:**
- `lang?: 'en' | 'vi'` - Ngôn ngữ trả về
- `category_id?: number` - Lọc theo category
- `difficulty?: ExerciseDifficultyLevel` - Lọc theo độ khó
- `muscle_group_id?: number` - Lọc theo nhóm cơ

**Ví dụ:**
```
GET /exercises?category_id=1&difficulty=intermediate&lang=vi
GET /exercises?muscle_group_id=1
```

**Response với lang:**
```json
[
  {
    "id": 1,
    "name": { "en": "Bench Press", "vi": "Đẩy ngực" },
    "name_text": "Đẩy ngực",
    "category": {
      "id": 1,
      "code": "strength",
      "name": { "en": "Strength", "vi": "Sức mạnh" }
    },
    "category_name": "Sức mạnh",
    "difficulty": "intermediate",
    "muscle_groups": [
      {
        "id": 1,
        "code": "chest",
        "name": { "en": "Chest", "vi": "Ngực" }
      }
    ],
    "muscle_groups_text": [
      {
        "id": 1,
        "code": "chest",
        "name": "Ngực",
        "is_primary": true
      }
    ]
  }
]
```

#### `GET /exercises/:id` - Đã cập nhật

**Query Parameters:**
- `lang?: 'en' | 'vi'` - Ngôn ngữ trả về

**Response:** Tương tự GET /exercises nhưng trả về 1 exercise

#### `POST /exercises` - Đã cập nhật

**Request Body:** Sử dụng `CreateExerciseDto` với các trường mới

**Response:** Exercise với đầy đủ relations

#### `PATCH /exercises/:id` - Đã cập nhật

**Request Body:** Sử dụng `UpdateExerciseDto` (tất cả trường optional)

**Response:** Exercise đã cập nhật với đầy đủ relations

## Cách Sử Dụng

### 1. Tạo Exercise mới với Category và Muscle Groups

```bash
POST /exercises
Content-Type: application/json

{
  "name": {
    "en": "Squat",
    "vi": "Gánh tạ"
  },
  "category_id": 1,
  "difficulty": "beginner",
  "muscle_groups": [
    { "id": 9, "is_primary": true },   // Quadriceps
    { "id": 11, "is_primary": false }  // Glutes
  ],
  "description": {
    "en": "Lower body exercise",
    "vi": "Bài tập phần dưới"
  }
}
```

### 2. Lọc Exercises theo Category

```bash
GET /exercises?category_id=1&lang=vi
```

### 3. Lọc Exercises theo Difficulty

```bash
GET /exercises?difficulty=beginner
```

### 4. Lọc Exercises theo Muscle Group

```bash
GET /exercises?muscle_group_id=1
```

### 5. Kết hợp nhiều filters

```bash
GET /exercises?category_id=1&difficulty=intermediate&muscle_group_id=1&lang=vi
```

### 6. Cập nhật Exercise

```bash
PATCH /exercises/1
Content-Type: application/json

{
  "difficulty": "advanced",
  "muscle_groups": [
    { "id": 1, "is_primary": true },
    { "id": 3, "is_primary": false }
  ]
}
```

### 7. Xóa Muscle Groups khỏi Exercise

```bash
PATCH /exercises/1
Content-Type: application/json

{
  "muscle_group_ids": []
}
```

## Lưu Ý

1. **Backward Compatibility**: Trường `muscle_group` (JSONB) vẫn được giữ lại để tương thích ngược, nhưng nên sử dụng `muscle_groups` mới.

2. **Validation**: 
   - Category ID phải tồn tại trong database
   - Muscle Group IDs phải tồn tại trong database
   - Difficulty phải là một trong: 'beginner', 'intermediate', 'advanced'

3. **Relations**: Tất cả endpoints tự động load relations (category, muscle_groups) để tránh N+1 query problem.

4. **Error Handling**: 
   - `NotFoundException` khi category hoặc muscle group không tồn tại
   - `NotFoundException` khi exercise không tồn tại

## Migration Path

Nếu bạn có dữ liệu cũ:
1. Chạy migration để tạo các bảng mới
2. Migrate dữ liệu từ `muscle_group` (JSONB) sang `exercise_muscle_groups`
3. Cập nhật API clients để sử dụng cấu trúc mới
4. Sau khi migrate xong, có thể xóa trường `muscle_group` cũ

## Next Steps

Có thể thêm các endpoints sau:
- `GET /exercise-categories` - Lấy danh sách categories
- `GET /muscle-groups` - Lấy danh sách muscle groups
- `POST /exercise-categories` - Tạo category mới
- `POST /muscle-groups` - Tạo muscle group mới

