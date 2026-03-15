# 🍽️ Meal Types Update - Thêm Pre/Post Workout

## ✅ Tổng Quan

Đã thêm 2 loại bữa ăn mới cho hệ thống meal plans:
- **pre_workout** - Bữa trước tập
- **post_workout** - Bữa sau tập

---

## 📦 Những Gì Đã Làm

### 1. Database Migration ✅

**File:** `migration-add-meal-types.sql`

```sql
ALTER TYPE meal_type_enum ADD VALUE IF NOT EXISTS 'pre_workout';
ALTER TYPE meal_type_enum ADD VALUE IF NOT EXISTS 'post_workout';
```

### 2. Schema Update ✅

**File:** `schema.sql`

```sql
CREATE TYPE meal_type_enum AS ENUM (
  'breakfast',    -- Bữa sáng
  'lunch',        -- Bữa trưa
  'dinner',       -- Bữa tối
  'snack',        -- Bữa phụ
  'pre_workout',  -- Bữa trước tập (NEW)
  'post_workout'  -- Bữa sau tập (NEW)
);
```

### 3. Entity Update ✅

**File:** `src/entities/meal-item.entity.ts`

```typescript
export enum MealTypeEnum {
  BREAKFAST = 'breakfast',
  LUNCH = 'lunch',
  DINNER = 'dinner',
  SNACK = 'snack',
  PRE_WORKOUT = 'pre_workout',    // NEW
  POST_WORKOUT = 'post_workout',  // NEW
}
```

### 4. DTO Update ✅

**File:** `src/meal-plans/dto/create-meal-item.dto.ts`

Updated Swagger documentation để hiển thị đầy đủ 6 loại bữa ăn.

---

## 🚀 Cách Chạy Migration

### Option 1: Chạy migration file

```bash
# Connect to PostgreSQL
psql -U postgres -d phanpeak_gym

# Run migration
\i Database/migration-add-meal-types.sql

# Verify
SELECT enum_range(NULL::meal_type_enum);
```

### Option 2: Chạy lệnh trực tiếp

```sql
ALTER TYPE meal_type_enum ADD VALUE IF NOT EXISTS 'pre_workout';
ALTER TYPE meal_type_enum ADD VALUE IF NOT EXISTS 'post_workout';
```

---

## 🎯 Use Cases

### 1. Pre-Workout Meal (Bữa trước tập)

**Mục đích:** Cung cấp năng lượng cho buổi tập

**Thời điểm:** 30-60 phút trước khi tập

**Thành phần:**
- Carbs nhanh (chuối, yến mạch, bánh mì)
- Protein vừa phải
- Ít chất béo (để dễ tiêu hóa)

**Ví dụ:**
```json
{
  "meal_type": "pre_workout",
  "name": "Chuối + Protein shake",
  "calories": 250,
  "protein": 20,
  "carbs": 35,
  "fat": 3,
  "note": "Ăn 45 phút trước tập"
}
```

### 2. Post-Workout Meal (Bữa sau tập)

**Mục đích:** Phục hồi cơ bắp, bổ sung glycogen

**Thời điểm:** Trong vòng 30-60 phút sau khi tập

**Thành phần:**
- Protein cao (để phục hồi cơ)
- Carbs cao (để bổ sung glycogen)
- Ít chất béo

**Ví dụ:**
```json
{
  "meal_type": "post_workout",
  "name": "Cơm gạo lứt + ức gà + rau",
  "calories": 500,
  "protein": 45,
  "carbs": 60,
  "fat": 8,
  "note": "Ăn trong 30 phút sau tập"
}
```

---

## 📋 Meal Plan Hoàn Chỉnh

Ví dụ một ngày tập của client:

```json
{
  "day_of_week": "monday",
  "meals": [
    {
      "meal_type": "breakfast",
      "name": "Yến mạch + trứng luộc",
      "time": "7:00 AM",
      "calories": 450
    },
    {
      "meal_type": "snack",
      "name": "Sữa chua + hạnh nhân",
      "time": "10:00 AM",
      "calories": 200
    },
    {
      "meal_type": "lunch",
      "name": "Cơm + cá + rau",
      "time": "12:00 PM",
      "calories": 600
    },
    {
      "meal_type": "pre_workout",
      "name": "Chuối + Protein shake",
      "time": "4:30 PM",
      "calories": 250,
      "note": "45 phút trước tập (5:15 PM)"
    },
    {
      "meal_type": "post_workout",
      "name": "Cơm + ức gà + rau",
      "time": "7:00 PM",
      "calories": 500,
      "note": "Sau khi tập xong (6:30 PM)"
    },
    {
      "meal_type": "snack",
      "name": "Sữa tươi không đường",
      "time": "9:00 PM",
      "calories": 150
    }
  ]
}
```

**Tổng:** 2,150 calories/ngày

---

## 🔄 API Usage

### Create Meal Item với Pre-Workout

```bash
curl -X POST http://localhost:3000/meal-plans/items \
  -H "Content-Type: application/json" \
  -d '{
    "meal_plan_id": 1,
    "day_of_week": "monday",
    "meal_type": "pre_workout",
    "name": "Chuối + Protein shake",
    "calories": 250,
    "protein": 20,
    "carbs": 35,
    "fat": 3,
    "note": "Ăn 45 phút trước tập"
  }'
```

### Create Meal Item với Post-Workout

```bash
curl -X POST http://localhost:3000/meal-plans/items \
  -H "Content-Type: application/json" \
  -d '{
    "meal_plan_id": 1,
    "day_of_week": "monday",
    "meal_type": "post_workout",
    "name": "Cơm gạo lứt + ức gà",
    "calories": 500,
    "protein": 45,
    "carbs": 60,
    "fat": 8,
    "note": "Ăn trong 30 phút sau tập"
  }'
```

---

## 📊 Meal Types Summary

| Meal Type | Tiếng Việt | Thời điểm | Mục đích |
|-----------|-----------|-----------|----------|
| `breakfast` | Bữa sáng | 7-9h | Khởi động ngày mới |
| `snack` | Bữa phụ | Linh hoạt | Duy trì năng lượng |
| `lunch` | Bữa trưa | 11-13h | Bữa chính giữa ngày |
| `pre_workout` | Trước tập | 30-60 phút trước | Cung cấp năng lượng tập |
| `post_workout` | Sau tập | 30-60 phút sau | Phục hồi cơ bắp |
| `dinner` | Bữa tối | 18-20h | Bữa chính cuối ngày |

---

## 🎨 Frontend Display

### Hiển thị Icon cho từng loại bữa

```typescript
const mealTypeIcons = {
  breakfast: '🌅',
  lunch: '🍱',
  dinner: '🍽️',
  snack: '🍎',
  pre_workout: '💪',
  post_workout: '🏋️'
};

const mealTypeLabels = {
  breakfast: 'Bữa sáng',
  lunch: 'Bữa trưa',
  dinner: 'Bữa tối',
  snack: 'Bữa phụ',
  pre_workout: 'Trước tập',
  post_workout: 'Sau tập'
};
```

### Timeline View

```
7:00  🌅 Breakfast: Yến mạch + trứng
10:00 🍎 Snack: Sữa chua
12:00 🍱 Lunch: Cơm + cá
16:30 💪 Pre-workout: Chuối + Shake
19:00 🏋️ Post-workout: Cơm + ức gà
21:00 🍎 Snack: Sữa tươi
```

---

## ⚠️ Important Notes

### 1. Migration Timing

- Migration phải chạy **TRƯỚC** khi deploy code mới
- PostgreSQL không cho phép xóa ENUM values dễ dàng
- Nếu cần rollback, phải tạo ENUM mới và migrate data

### 2. Existing Data

- Data cũ vẫn giữ nguyên (breakfast, lunch, dinner, snack)
- Không cần update data cũ
- Chỉ có thể tạo meal items mới với pre_workout/post_workout

### 3. Validation

- Frontend nên validate meal_type trước khi gửi
- Backend đã có validation với `@IsEnum(MealTypeEnum)`

---

## 🧪 Testing

### 1. Verify ENUM values

```sql
SELECT enum_range(NULL::meal_type_enum);
-- Expected: {breakfast,lunch,dinner,snack,pre_workout,post_workout}
```

### 2. Test Create Meal Item

```bash
# Test pre_workout
curl -X POST http://localhost:3000/meal-plans/items \
  -H "Content-Type: application/json" \
  -d '{"meal_plan_id":1,"day_of_week":"monday","meal_type":"pre_workout","name":"Test"}'

# Test post_workout
curl -X POST http://localhost:3000/meal-plans/items \
  -H "Content-Type: application/json" \
  -d '{"meal_plan_id":1,"day_of_week":"monday","meal_type":"post_workout","name":"Test"}'
```

### 3. Check Swagger

Vào `http://localhost:3000/api` và kiểm tra:
- POST /meal-plans/items
- Field `meal_type` phải có 6 options

---

## 💡 Best Practices

### 1. Timing Guidelines

**Pre-Workout:**
- 30-45 phút trước: Snack nhẹ (chuối, shake)
- 1-2 giờ trước: Bữa nhỏ (yến mạch, bánh mì)
- 2-3 giờ trước: Bữa đầy đủ (cơm, thịt, rau)

**Post-Workout:**
- 0-30 phút sau: Protein shake + carbs nhanh
- 30-60 phút sau: Bữa đầy đủ (cơm, thịt, rau)

### 2. Macro Ratios

**Pre-Workout:**
- Carbs: 60-70%
- Protein: 20-30%
- Fat: 10-15%

**Post-Workout:**
- Protein: 40-50%
- Carbs: 40-50%
- Fat: 10-15%

---

## 🎯 Summary

✅ Đã thêm 2 meal types mới: `pre_workout` và `post_workout`
✅ Database migration sẵn sàng
✅ Entity và DTO đã update
✅ Build thành công, không có lỗi
✅ Swagger documentation đầy đủ

**Next Steps:**
1. Chạy migration trong database
2. Restart server
3. Test trên Swagger UI
4. Update frontend để support 2 meal types mới
