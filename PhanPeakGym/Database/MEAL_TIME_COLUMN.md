# ⏰ Meal Time Column - Thêm Cột Thời Gian

## ✅ Tổng Quan

Đã thêm cột `time` vào bảng `meal_items` để chỉ định **thời gian cụ thể** trong ngày cho mỗi bữa ăn.

---

## 📦 Những Gì Đã Làm

### 1. Database Migration ✅

**File:** `migration-add-meal-time.sql`

```sql
ALTER TABLE meal_items 
ADD COLUMN IF NOT EXISTS time TIME;
```

### 2. Schema Update ✅

**File:** `schema.sql`

```sql
CREATE TABLE meal_items (
    id SERIAL PRIMARY KEY,
    meal_plan_id INTEGER NOT NULL,
    day_of_week day_of_week_type NOT NULL,
    meal_type meal_type_enum NOT NULL,
    name VARCHAR(255) NOT NULL,
    time TIME,                    -- NEW ⭐
    calories INTEGER,
    protein FLOAT,
    carbs FLOAT,
    fat FLOAT,
    image VARCHAR(500),
    note TEXT
);
```

### 3. Entity Update ✅

**File:** `src/entities/meal-item.entity.ts`

```typescript
@Entity('meal_items')
export class MealItem {
  // ... other fields
  
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'time', nullable: true })
  time: string;  // NEW ⭐ Format: "HH:MM"

  @Column({ type: 'int', nullable: true })
  calories: number;
  
  // ... other fields
}
```

### 4. DTO Update ✅

**File:** `src/meal-plans/dto/create-meal-item.dto.ts`

```typescript
export class CreateMealItemDto {
  // ... other fields
  
  @ApiProperty({ 
    required: false,
    description: 'Time of day for the meal (HH:MM format)',
    example: '07:30'
  })
  @IsOptional()
  @IsString()
  time?: string;
  
  // ... other fields
}
```

---

## 🚀 Chạy Migration

### Option 1: Chạy migration file

```bash
# Connect to PostgreSQL
psql -U postgres -d phanpeak_gym

# Run migration
\i Database/migration-add-meal-time.sql

# Verify
\d meal_items
```

### Option 2: Chạy lệnh trực tiếp

```sql
ALTER TABLE meal_items ADD COLUMN IF NOT EXISTS time TIME;
```

---

## 📋 Format Thời Gian

### PostgreSQL TIME Type

- **Format:** `HH:MM:SS` hoặc `HH:MM`
- **Range:** `00:00:00` đến `23:59:59`
- **Storage:** 8 bytes

### Ví dụ hợp lệ:

```sql
'07:00'      -- 7 giờ sáng
'07:30'      -- 7 giờ 30 sáng
'12:00'      -- 12 giờ trưa
'16:30'      -- 4 giờ 30 chiều
'19:00'      -- 7 giờ tối
'23:59'      -- 11 giờ 59 tối
```

---

## 🎯 Use Cases

### 1. Meal Plan với Thời Gian Cụ Thể

```json
{
  "meal_plan_id": 1,
  "day_of_week": "monday",
  "meals": [
    {
      "meal_type": "breakfast",
      "name": "Yến mạch + trứng luộc",
      "time": "07:00",
      "calories": 450,
      "note": "Ăn ngay sau khi thức dậy"
    },
    {
      "meal_type": "snack",
      "name": "Sữa chua + hạnh nhân",
      "time": "10:00",
      "calories": 200
    },
    {
      "meal_type": "lunch",
      "name": "Cơm + cá + rau",
      "time": "12:00",
      "calories": 600
    },
    {
      "meal_type": "pre_workout",
      "name": "Chuối + Protein shake",
      "time": "16:30",
      "calories": 250,
      "note": "Tập lúc 17:15"
    },
    {
      "meal_type": "post_workout",
      "name": "Cơm + ức gà",
      "time": "19:00",
      "calories": 500,
      "note": "Sau khi tập xong"
    },
    {
      "meal_type": "dinner",
      "name": "Salad + cá hồi",
      "time": "20:30",
      "calories": 400
    }
  ]
}
```

### 2. Timeline View

```
📅 Monday - Meal Schedule

07:00  🌅 Breakfast: Yến mạch + trứng (450 cal)
10:00  🍎 Snack: Sữa chua + hạnh nhân (200 cal)
12:00  🍱 Lunch: Cơm + cá + rau (600 cal)
16:30  💪 Pre-workout: Chuối + Shake (250 cal)
       ⏰ Workout: 17:15 - 18:30
19:00  🏋️ Post-workout: Cơm + ức gà (500 cal)
20:30  🍽️ Dinner: Salad + cá hồi (400 cal)

Total: 2,400 calories
```

---

## 🔄 API Usage

### Create Meal Item với Time

```bash
curl -X POST http://localhost:3000/meal-plans/items \
  -H "Content-Type: application/json" \
  -d '{
    "meal_plan_id": 1,
    "day_of_week": "monday",
    "meal_type": "breakfast",
    "name": "Yến mạch + trứng luộc",
    "time": "07:00",
    "calories": 450,
    "protein": 25,
    "carbs": 60,
    "fat": 10,
    "note": "Ăn ngay sau khi thức dậy"
  }'
```

### Response Example

```json
{
  "id": 1,
  "meal_plan_id": 1,
  "day_of_week": "monday",
  "meal_type": "breakfast",
  "name": "Yến mạch + trứng luộc",
  "time": "07:00:00",
  "calories": 450,
  "protein": 25,
  "carbs": 60,
  "fat": 10,
  "note": "Ăn ngay sau khi thức dậy"
}
```

---

## 📊 Thời Gian Khuyến Nghị

### Meal Timing Guidelines

| Meal Type | Thời gian khuyến nghị | Ghi chú |
|-----------|----------------------|---------|
| **Breakfast** | 06:00 - 09:00 | Trong 1h sau khi thức dậy |
| **Snack 1** | 09:30 - 10:30 | Giữa sáng |
| **Lunch** | 11:30 - 13:00 | Bữa chính giữa ngày |
| **Snack 2** | 15:00 - 16:00 | Giữa chiều |
| **Pre-workout** | 30-60 phút trước tập | Tùy giờ tập |
| **Post-workout** | 30-60 phút sau tập | Tùy giờ tập |
| **Dinner** | 18:00 - 20:00 | Bữa chính cuối ngày |
| **Snack 3** | 21:00 - 22:00 | Trước khi ngủ (nếu cần) |

### Workout Timing Examples

**Tập buổi sáng (6:00 AM):**
```
05:30  Pre-workout: Chuối + Shake
06:00  Workout
07:30  Post-workout: Yến mạch + trứng
```

**Tập buổi trưa (12:00 PM):**
```
11:30  Pre-workout: Bánh mì + PB
12:00  Workout
13:30  Post-workout: Cơm + thịt + rau
```

**Tập buổi chiều (17:00 PM):**
```
16:30  Pre-workout: Chuối + Shake
17:00  Workout
18:30  Post-workout: Cơm + ức gà
```

---

## 🎨 Frontend Implementation

### 1. Time Input Component

```typescript
// React example
<input 
  type="time" 
  value={mealTime}
  onChange={(e) => setMealTime(e.target.value)}
  step="300" // 5 minutes step
/>
```

### 2. Display Time

```typescript
// Format time for display
const formatTime = (time: string) => {
  if (!time) return '-';
  
  // Convert "07:00:00" to "7:00 AM"
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  
  return `${displayHour}:${minutes} ${ampm}`;
};

// Usage
formatTime('07:00:00'); // "7:00 AM"
formatTime('16:30:00'); // "4:30 PM"
formatTime('19:00:00'); // "7:00 PM"
```

### 3. Sort Meals by Time

```typescript
const sortedMeals = meals.sort((a, b) => {
  if (!a.time) return 1;
  if (!b.time) return -1;
  return a.time.localeCompare(b.time);
});
```

### 4. Timeline Component

```tsx
function MealTimeline({ meals }: { meals: MealItem[] }) {
  const sortedMeals = meals
    .filter(m => m.time)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="timeline">
      {sortedMeals.map(meal => (
        <div key={meal.id} className="timeline-item">
          <div className="time">{formatTime(meal.time)}</div>
          <div className="meal">
            <span className="icon">{getMealIcon(meal.meal_type)}</span>
            <span className="name">{meal.name}</span>
            <span className="calories">{meal.calories} cal</span>
          </div>
        </div>
      ))}
    </div>
  );
}
```

---

## 🔔 Notification/Reminder Feature

### Meal Reminder System

Với cột `time`, bạn có thể implement tính năng nhắc nhở:

```typescript
// Example: Schedule notifications
function scheduleMealReminders(meals: MealItem[]) {
  meals.forEach(meal => {
    if (meal.time) {
      // Schedule notification 15 minutes before
      const [hours, minutes] = meal.time.split(':');
      const reminderTime = new Date();
      reminderTime.setHours(parseInt(hours));
      reminderTime.setMinutes(parseInt(minutes) - 15);
      
      scheduleNotification({
        time: reminderTime,
        title: `Meal Reminder: ${meal.meal_type}`,
        body: `Time to eat: ${meal.name}`,
        data: { mealId: meal.id }
      });
    }
  });
}
```

---

## 📱 Mobile App Features

### 1. Push Notifications
```
🔔 15 minutes before meal time
"Time for breakfast! Yến mạch + trứng luộc (450 cal)"
```

### 2. Daily Schedule View
```
Today's Meals
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ 07:00  Breakfast (450 cal)
✅ 10:00  Snack (200 cal)
⏰ 12:00  Lunch (600 cal)        ← Next
   16:30  Pre-workout (250 cal)
   19:00  Post-workout (500 cal)
   20:30  Dinner (400 cal)

Progress: 650 / 2,400 cal (27%)
```

### 3. Check-in Feature
```typescript
// Mark meal as eaten
function checkInMeal(mealId: number) {
  return fetch(`/api/meal-items/${mealId}/check-in`, {
    method: 'POST',
    body: JSON.stringify({
      eaten_at: new Date().toISOString(),
      actual_time: new Date().toTimeString().slice(0, 5)
    })
  });
}
```

---

## 🧪 Testing

### 1. Test Migration

```sql
-- Add test data
INSERT INTO meal_items (
  meal_plan_id, day_of_week, meal_type, name, time, calories
) VALUES 
  (1, 'monday', 'breakfast', 'Test Breakfast', '07:00', 450),
  (1, 'monday', 'lunch', 'Test Lunch', '12:00', 600),
  (1, 'monday', 'dinner', 'Test Dinner', '19:00', 500);

-- Query meals ordered by time
SELECT day_of_week, time, meal_type, name, calories
FROM meal_items
WHERE meal_plan_id = 1
ORDER BY day_of_week, time;
```

### 2. Test API

```bash
# Create meal with time
curl -X POST http://localhost:3000/meal-plans/items \
  -H "Content-Type: application/json" \
  -d '{
    "meal_plan_id": 1,
    "day_of_week": "monday",
    "meal_type": "breakfast",
    "name": "Test Meal",
    "time": "07:30"
  }'

# Get meals for a day (should be ordered by time)
curl http://localhost:3000/meal-plans/1/items?day=monday
```

---

## ⚠️ Important Notes

### 1. Time Format

- **Input:** `"HH:MM"` (e.g., `"07:30"`)
- **Storage:** PostgreSQL stores as `TIME` type
- **Output:** May include seconds `"HH:MM:SS"` (e.g., `"07:30:00"`)

### 2. Nullable Field

- `time` là **optional** (nullable)
- Meal items cũ không có time vẫn valid
- Frontend nên handle `null` time gracefully

### 3. Validation

Nếu cần validate time format, thêm vào DTO:

```typescript
import { Matches } from 'class-validator';

@ApiProperty({ 
  required: false,
  pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
})
@IsOptional()
@Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
  message: 'Time must be in HH:MM format (e.g., 07:30)'
})
time?: string;
```

---

## 💡 Best Practices

### 1. Consistent Timing

- Giữ thời gian ăn đều đặn mỗi ngày
- Khoảng cách giữa các bữa: 2-3 giờ
- Bữa cuối cách giờ ngủ: 2-3 giờ

### 2. Workout Timing

- Pre-workout: 30-60 phút trước
- Post-workout: Trong 30-60 phút sau
- Adjust time dựa trên workout schedule

### 3. User Experience

- Hiển thị time theo timezone của user
- Cho phép user customize time dễ dàng
- Gửi reminder notification

---

## 🎯 Summary

✅ Đã thêm cột `time` vào `meal_items`
✅ Database migration sẵn sàng
✅ Entity và DTO đã update
✅ Build thành công, không có lỗi
✅ Swagger documentation đầy đủ

**Benefits:**
- ⏰ Chỉ định giờ ăn cụ thể cho từng bữa
- 📅 Tạo meal schedule chi tiết
- 🔔 Enable meal reminder notifications
- 📊 Better meal tracking và compliance
- 📱 Improve mobile app UX

**Next Steps:**
1. Chạy migration trong database
2. Restart server
3. Test trên Swagger UI
4. Update frontend để hiển thị time
5. Implement reminder notifications (optional)
