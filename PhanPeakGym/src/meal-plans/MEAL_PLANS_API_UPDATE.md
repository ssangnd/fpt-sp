# 🍽️ Meal Plans API - Cập Nhật

## ✅ Tổng Quan

Đã cập nhật và cải thiện API meal plans với các tính năng mới:
- ✅ Sort meals theo thời gian
- ✅ Get meal plans theo client
- ✅ Filter meals theo ngày
- ✅ Update/Delete meal items
- ✅ Better ordering và organization

---

## 🎯 API Endpoints Đã Cập Nhật

### 1. **GET /meal-plans** ✅
Lấy tất cả meal plans (sorted by created_at DESC)

```bash
curl -X GET http://localhost:3000/meal-plans
```

**Response:**
```json
[
  {
    "id": 1,
    "client_id": 5,
    "week": 1,
    "description": "Chế độ tăng cơ",
    "created_at": "2026-01-19T00:00:00.000Z",
    "client": { "id": 5, "full_name": "Nguyễn Văn A" },
    "items": [...]
  }
]
```

---

### 2. **GET /meal-plans/client/:clientId** ⭐ NEW
Lấy tất cả meal plans của một client

```bash
curl -X GET http://localhost:3000/meal-plans/client/5
```

**Response:**
```json
[
  {
    "id": 3,
    "client_id": 5,
    "week": 3,
    "description": "Tuần 3 - Tăng cường protein",
    "created_at": "2026-01-19T00:00:00.000Z"
  },
  {
    "id": 2,
    "client_id": 5,
    "week": 2,
    "description": "Tuần 2 - Duy trì",
    "created_at": "2026-01-12T00:00:00.000Z"
  }
]
```

---

### 3. **GET /meal-plans/:id/items?day=monday** ✅ IMPROVED
Lấy meal items với sorting và filtering

**Features:**
- ✅ Sort theo `day_of_week` và `time`
- ✅ Optional filter theo ngày

**Examples:**

**Get all items (sorted):**
```bash
curl -X GET http://localhost:3000/meal-plans/1/items
```

**Get items for Monday only:**
```bash
curl -X GET http://localhost:3000/meal-plans/1/items?day=monday
```

**Response:**
```json
[
  {
    "id": 1,
    "meal_plan_id": 1,
    "day_of_week": "monday",
    "meal_type": "breakfast",
    "name": "Yến mạch + trứng",
    "time": "07:00:00",
    "calories": 450,
    "protein": 25,
    "carbs": 60,
    "fat": 10
  },
  {
    "id": 2,
    "day_of_week": "monday",
    "meal_type": "snack",
    "name": "Sữa chua",
    "time": "10:00:00",
    "calories": 200
  },
  {
    "id": 3,
    "day_of_week": "monday",
    "meal_type": "lunch",
    "name": "Cơm + cá",
    "time": "12:00:00",
    "calories": 600
  }
]
```

---

### 4. **PATCH /meal-plans/items/:itemId** ⭐ NEW
Update một meal item

```bash
curl -X PATCH http://localhost:3000/meal-plans/items/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Yến mạch + trứng + chuối",
    "time": "07:30",
    "calories": 500
  }'
```

**Use Cases:**
- Thay đổi tên món ăn
- Điều chỉnh thời gian
- Update calories/macros
- Thay đổi meal_type

---

### 5. **DELETE /meal-plans/items/:itemId** ⭐ NEW
Xóa một meal item

```bash
curl -X DELETE http://localhost:3000/meal-plans/items/1
```

**Use Cases:**
- Xóa món ăn không phù hợp
- Điều chỉnh meal plan

---

## 📊 Complete API Reference

### Meal Plans

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/meal-plans` | Tạo meal plan mới |
| GET | `/meal-plans` | Lấy tất cả meal plans |
| GET | `/meal-plans/client/:clientId` | Lấy meal plans theo client ⭐ |
| GET | `/meal-plans/:id` | Lấy meal plan theo ID |
| PATCH | `/meal-plans/:id` | Update meal plan |
| DELETE | `/meal-plans/:id` | Xóa meal plan |

### Meal Items

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/meal-plans/:id/items` | Thêm meal item |
| GET | `/meal-plans/:id/items?day=monday` | Lấy meal items (sorted, filtered) ✅ |
| PATCH | `/meal-plans/items/:itemId` | Update meal item ⭐ |
| DELETE | `/meal-plans/items/:itemId` | Xóa meal item ⭐ |

---

## 🎯 Use Cases

### 1. Tạo Meal Plan Hoàn Chỉnh

```bash
# Step 1: Tạo meal plan
curl -X POST http://localhost:3000/meal-plans \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": 5,
    "created_by": 1,
    "week": 1,
    "description": "Chế độ tăng cơ tuần 1"
  }'

# Response: { "id": 1, ... }

# Step 2: Thêm meals cho Monday
curl -X POST http://localhost:3000/meal-plans/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "day_of_week": "monday",
    "meal_type": "breakfast",
    "name": "Yến mạch + trứng",
    "time": "07:00",
    "calories": 450,
    "protein": 25,
    "carbs": 60,
    "fat": 10
  }'

curl -X POST http://localhost:3000/meal-plans/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "day_of_week": "monday",
    "meal_type": "lunch",
    "name": "Cơm + cá",
    "time": "12:00",
    "calories": 600
  }'

# ... thêm các meals khác
```

---

### 2. Xem Meal Schedule Theo Ngày

```bash
# Xem meals cho Monday
curl -X GET 'http://localhost:3000/meal-plans/1/items?day=monday'

# Xem meals cho Tuesday
curl -X GET 'http://localhost:3000/meal-plans/1/items?day=tuesday'
```

**Response sẽ sorted theo time:**
```json
[
  { "time": "07:00", "meal_type": "breakfast", ... },
  { "time": "10:00", "meal_type": "snack", ... },
  { "time": "12:00", "meal_type": "lunch", ... },
  { "time": "16:30", "meal_type": "pre_workout", ... },
  { "time": "19:00", "meal_type": "post_workout", ... }
]
```

---

### 3. Update Meal Item

```bash
# Client muốn đổi giờ ăn sáng
curl -X PATCH http://localhost:3000/meal-plans/items/1 \
  -H "Content-Type: application/json" \
  -d '{ "time": "08:00" }'

# PT muốn tăng calories
curl -X PATCH http://localhost:3000/meal-plans/items/1 \
  -H "Content-Type: application/json" \
  -d '{ "calories": 500, "protein": 30 }'
```

---

### 4. Xem Tất Cả Meal Plans Của Client

```bash
# Xem meal plans của client ID = 5
curl -X GET http://localhost:3000/meal-plans/client/5
```

**Response:**
```json
[
  {
    "id": 3,
    "week": 3,
    "description": "Tuần 3",
    "created_at": "2026-01-19T00:00:00.000Z"
  },
  {
    "id": 2,
    "week": 2,
    "description": "Tuần 2",
    "created_at": "2026-01-12T00:00:00.000Z"
  },
  {
    "id": 1,
    "week": 1,
    "description": "Tuần 1",
    "created_at": "2026-01-05T00:00:00.000Z"
  }
]
```

---

## 📱 Frontend Integration

### 1. Display Meal Schedule

```typescript
// Fetch meals for a specific day
async function getMealsForDay(planId: number, day: string) {
  const response = await fetch(
    `http://localhost:3000/meal-plans/${planId}/items?day=${day}`
  );
  return await response.json();
}

// Usage
const mondayMeals = await getMealsForDay(1, 'monday');

// Display timeline
mondayMeals.forEach(meal => {
  console.log(`${meal.time} - ${meal.meal_type}: ${meal.name} (${meal.calories} cal)`);
});
```

### 2. Weekly View

```typescript
const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

async function getWeeklyMeals(planId: number) {
  const weeklyMeals = {};
  
  for (const day of daysOfWeek) {
    weeklyMeals[day] = await getMealsForDay(planId, day);
  }
  
  return weeklyMeals;
}
```

### 3. Update Meal

```typescript
async function updateMeal(itemId: number, updates: Partial<MealItem>) {
  const response = await fetch(
    `http://localhost:3000/meal-plans/items/${itemId}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    }
  );
  return await response.json();
}

// Usage
await updateMeal(1, { time: '08:00', calories: 500 });
```

### 4. Delete Meal

```typescript
async function deleteMeal(itemId: number) {
  await fetch(
    `http://localhost:3000/meal-plans/items/${itemId}`,
    { method: 'DELETE' }
  );
}
```

---

## 🎨 UI Examples

### Daily Timeline View

```
📅 Monday - January 19, 2026

07:00  🌅 Breakfast
       Yến mạch + trứng luộc
       450 cal | P: 25g | C: 60g | F: 10g

10:00  🍎 Snack
       Sữa chua + hạnh nhân
       200 cal | P: 15g | C: 20g | F: 8g

12:00  🍱 Lunch
       Cơm gạo lứt + cá + rau
       600 cal | P: 40g | C: 70g | F: 12g

16:30  💪 Pre-workout
       Chuối + Protein shake
       250 cal | P: 20g | C: 35g | F: 3g

19:00  🏋️ Post-workout
       Cơm + ức gà + rau
       500 cal | P: 45g | C: 60g | F: 8g

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total: 2,000 cal | P: 145g | C: 245g | F: 41g
```

### Weekly Calendar View

```
        Mon    Tue    Wed    Thu    Fri    Sat    Sun
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
07:00   🌅     🌅     🌅     🌅     🌅     🌅     🌅
10:00   🍎     🍎     🍎     🍎     🍎     🍎     🍎
12:00   🍱     🍱     🍱     🍱     🍱     🍱     🍱
16:30   💪     💪     💪     💪     💪     -      -
19:00   🏋️     🏋️     🏋️     🏋️     🏋️     🍽️     🍽️

Total   2000   2000   2000   2000   2000   1800   1800
        cal    cal    cal    cal    cal    cal    cal
```

---

## 🔄 Sorting Logic

### Service Layer

```typescript
getItems(mealPlanId: number, dayOfWeek?: string): Promise<MealItem[]> {
  const where: any = { meal_plan_id: mealPlanId };
  
  if (dayOfWeek) {
    where.day_of_week = dayOfWeek;
  }

  return this.mealItemsRepository.find({
    where,
    order: {
      day_of_week: 'ASC',  // Monday -> Sunday
      time: 'ASC',          // 07:00 -> 23:00
    },
  });
}
```

**Result:** Meals được sort theo:
1. Thứ trong tuần (Monday → Sunday)
2. Thời gian trong ngày (sớm → muộn)

---

## 📊 Query Examples

### Get meals for entire week (sorted)

```sql
SELECT * FROM meal_items 
WHERE meal_plan_id = 1 
ORDER BY 
  CASE day_of_week
    WHEN 'monday' THEN 1
    WHEN 'tuesday' THEN 2
    WHEN 'wednesday' THEN 3
    WHEN 'thursday' THEN 4
    WHEN 'friday' THEN 5
    WHEN 'saturday' THEN 6
    WHEN 'sunday' THEN 7
  END,
  time ASC;
```

### Get meals for specific day

```sql
SELECT * FROM meal_items 
WHERE meal_plan_id = 1 
  AND day_of_week = 'monday'
ORDER BY time ASC;
```

---

## ✅ Summary

### Đã Cập Nhật:

1. ✅ **Sorting** - Meals được sort theo day và time
2. ✅ **Filter by day** - Query param `?day=monday`
3. ✅ **Get by client** - `GET /meal-plans/client/:clientId`
4. ✅ **Update item** - `PATCH /meal-plans/items/:itemId`
5. ✅ **Delete item** - `DELETE /meal-plans/items/:itemId`
6. ✅ **Better ordering** - All lists sorted by created_at DESC

### Benefits:

- 📅 Timeline view cho meals
- 🔄 Easy CRUD operations cho meal items
- 👤 Client-specific meal plans
- ⏰ Time-based sorting
- 📱 Better mobile app support

### Next Steps:

1. ✅ Restart server
2. ✅ Test trên Swagger UI
3. Frontend có thể implement:
   - Daily timeline view
   - Weekly calendar view
   - Meal reminders
   - Progress tracking
