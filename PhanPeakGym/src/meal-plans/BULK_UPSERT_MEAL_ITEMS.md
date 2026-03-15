# 🔄 Bulk Upsert Meal Items API (PUT)

## ✅ Tổng Quan

API **PUT** để **vừa create vừa update** nhiều meal items cùng lúc. Đây là tính năng "upsert" (update or insert).

**Logic:**
- ✅ Item có `id` và tồn tại → **UPDATE**
- ✅ Item không có `id` hoặc `id` không tồn tại → **CREATE**

**Lợi ích:**
- ⚡ Một API cho cả create và update
- 📅 Sync meal plan dễ dàng
- 🔄 Replace toàn bộ meal plan
- 🎯 Perfect cho sync từ frontend

---

## 🎯 API Endpoint

### PUT /meal-plans/:id/items/bulk

Upsert (create or update) nhiều meal items cùng lúc

**Path Parameters:**
- `id` - Meal plan ID

**Request Body:**
```json
{
  "items": [
    {
      "id": 1,
      "day_of_week": "monday",
      "meal_type": "breakfast",
      "name": "Yến mạch + trứng (updated)",
      "serving": "60g yến mạch + 2 quả trứng",
      "time": "07:00",
      "calories": 500
    },
    {
      "day_of_week": "monday",
      "meal_type": "lunch",
      "name": "Cơm + ức gà (new)",
      "serving": "1 chén cơm + 150g ức gà",
      "time": "12:00",
      "calories": 600
    },
    {
      "id": 3,
      "day_of_week": "monday",
      "meal_type": "dinner",
      "name": "Cá hồi + rau (updated)",
      "time": "19:00",
      "calories": 500
    }
  ]
}
```

**Response:**
```json
[
  {
    "id": 1,
    "meal_plan_id": 1,
    "day_of_week": "monday",
    "meal_type": "breakfast",
    "name": "Yến mạch + trứng (updated)",
    "serving": "60g yến mạch + 2 quả trứng",
    "time": "07:00:00",
    "calories": 500
  },
  {
    "id": 4,
    "meal_plan_id": 1,
    "day_of_week": "monday",
    "meal_type": "lunch",
    "name": "Cơm + ức gà (new)",
    "serving": "1 chén cơm + 150g ức gà",
    "time": "12:00:00",
    "calories": 600
  },
  {
    "id": 3,
    "meal_plan_id": 1,
    "day_of_week": "monday",
    "meal_type": "dinner",
    "name": "Cá hồi + rau (updated)",
    "time": "19:00:00",
    "calories": 500
  }
]
```

---

## 📋 Request Schema

### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `items` | Array | Array of meal items (required, min 1 item) |

### Meal Item Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | number | ❌ | **ID của item. Nếu có và tồn tại → update, nếu không → create** |
| `day_of_week` | enum | ✅ | monday, tuesday, etc. |
| `meal_type` | enum | ✅ | breakfast, lunch, etc. |
| `name` | string | ✅ | Tên món ăn |
| `serving` | string | ❌ | Khẩu phần |
| `time` | string | ❌ | Thời gian (HH:MM) |
| `calories` | number | ❌ | Calories (>= 0) |
| `protein` | number | ❌ | Protein (>= 0) |
| `carbs` | number | ❌ | Carbs (>= 0) |
| `fat` | number | ❌ | Fat (>= 0) |
| `sodium` | number | ❌ | Sodium (>= 0) |
| `note` | string | ❌ | Ghi chú |

**Important:**
- ✅ `id` là **optional**
- ✅ Nếu có `id` và item tồn tại → **UPDATE**
- ✅ Nếu không có `id` hoặc `id` không tồn tại → **CREATE**
- ✅ Items mới sẽ được tạo với đầy đủ fields (required fields bắt buộc)

---

## 🎯 Use Cases

### 1. Sync Meal Plan từ Frontend

```bash
curl -X PUT http://localhost:3000/meal-plans/1/items/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "id": 1,
        "day_of_week": "monday",
        "meal_type": "breakfast",
        "name": "Yến mạch + trứng",
        "serving": "50g yến mạch + 2 quả trứng",
        "time": "07:00",
        "calories": 450
      },
      {
        "id": 2,
        "day_of_week": "monday",
        "meal_type": "lunch",
        "name": "Cơm + ức gà (updated)",
        "serving": "1 chén cơm + 150g ức gà",
        "time": "12:00",
        "calories": 650
      },
      {
        "day_of_week": "monday",
        "meal_type": "snack",
        "name": "Chuối (new)",
        "serving": "1 quả",
        "time": "10:00",
        "calories": 100
      }
    ]
  }'
```

**Result:**
- Item 1: **Updated** (có id và tồn tại)
- Item 2: **Updated** (có id và tồn tại)
- Item 3: **Created** (không có id)

### 2. Replace Toàn Bộ Meal Plan

```javascript
// Frontend: User thay đổi toàn bộ meal plan
const newMealPlan = [
  { id: 1, day_of_week: 'monday', meal_type: 'breakfast', name: 'New breakfast', ... },
  { id: 2, day_of_week: 'monday', meal_type: 'lunch', name: 'New lunch', ... },
  { day_of_week: 'monday', meal_type: 'dinner', name: 'New dinner', ... }, // New item
];

// Sync toàn bộ - items có id sẽ update, không có id sẽ create
await fetch(`/meal-plans/1/items/bulk`, {
  method: 'PUT',
  body: JSON.stringify({ items: newMealPlan })
});
```

### 3. Copy và Modify Meals

```javascript
// Copy Monday meals to Tuesday, với một số thay đổi
const mondayMeals = await getMealsForDay(mealPlanId, 'monday');
const tuesdayMeals = await getMealsForDay(mealPlanId, 'tuesday');

// Update existing Tuesday meals or create new ones
const upsertData = mondayMeals.map((mondayMeal, index) => {
  const tuesdayMeal = tuesdayMeals[index];
  
  return {
    id: tuesdayMeal?.id, // Nếu có → update, không có → create
    day_of_week: 'tuesday',
    meal_type: mondayMeal.meal_type,
    name: mondayMeal.name,
    serving: mondayMeal.serving,
    time: mondayMeal.time,
    calories: mondayMeal.calories,
    // ... other fields
  };
});

await bulkUpsert(mealPlanId, { items: upsertData });
```

### 4. Import Meal Plan Template

```javascript
// Import template và sync với meal plan hiện tại
const template = [
  { day_of_week: 'monday', meal_type: 'breakfast', name: 'Template breakfast', ... },
  { day_of_week: 'monday', meal_type: 'lunch', name: 'Template lunch', ... },
];

// Get existing meals
const existingMeals = await getMeals(mealPlanId);

// Map template với existing meals
const upsertData = template.map(templateMeal => {
  const existing = existingMeals.find(
    m => m.day_of_week === templateMeal.day_of_week && 
         m.meal_type === templateMeal.meal_type
  );
  
  return {
    id: existing?.id, // Update nếu có, create nếu không
    ...templateMeal
  };
});

await bulkUpsert(mealPlanId, { items: upsertData });
```

---

## 🔄 Comparison: POST vs PATCH vs PUT

| Method | Endpoint | Use Case | Behavior |
|--------|----------|----------|----------|
| **POST** | `/meal-plans/:id/items/bulk` | Create only | Tạo mới items (không có id) |
| **PATCH** | `/meal-plans/:id/items/bulk` | Update only | Update items (phải có id và tồn tại) |
| **PUT** | `/meal-plans/:id/items/bulk` | **Upsert** | **Vừa create vừa update** ⭐ |

### When to Use Each

**POST (Create):**
- ✅ Tạo meal plan mới từ đầu
- ✅ Thêm meals mới vào meal plan
- ✅ Import meal plan template

**PATCH (Update):**
- ✅ Điều chỉnh calories cho meals hiện có
- ✅ Thay đổi thời gian ăn
- ✅ Update serving sizes

**PUT (Upsert):**
- ✅ **Sync meal plan từ frontend** (có thể có items mới và items cũ)
- ✅ **Replace toàn bộ meal plan** (update existing, create missing)
- ✅ **Copy meals giữa các ngày** (update nếu có, create nếu không)
- ✅ **Import và merge** với meal plan hiện tại

---

## 📱 Frontend Integration

### React Example: Sync Meal Plan

```tsx
function MealPlanEditor({ mealPlanId }: Props) {
  const [meals, setMeals] = useState<MealItem[]>([]);

  const saveMealPlan = async () => {
    // Prepare upsert data
    // Items with id → will be updated
    // Items without id → will be created
    const upsertData = meals.map(meal => ({
      id: meal.id, // May be undefined for new items
      day_of_week: meal.day_of_week,
      meal_type: meal.meal_type,
      name: meal.name,
      serving: meal.serving,
      time: meal.time,
      calories: meal.calories,
      // ... other fields
    }));

    try {
      const response = await fetch(
        `http://localhost:3000/meal-plans/${mealPlanId}/items/bulk`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: upsertData })
        }
      );
      
      const savedMeals = await response.json();
      console.log(`✅ Saved ${savedMeals.length} meals`);
      
      // Update local state with returned data (includes new IDs)
      setMeals(savedMeals);
    } catch (error) {
      console.error('Failed to save meal plan:', error);
    }
  };

  return (
    <div>
      <MealList meals={meals} onChange={setMeals} />
      <button onClick={saveMealPlan}>Save Meal Plan</button>
    </div>
  );
}
```

### Vue Example: Replace Meal Plan

```vue
<template>
  <div>
    <meal-editor :meals="meals" @change="handleChange" />
    <button @click="syncMealPlan">Sync Meal Plan</button>
  </div>
</template>

<script>
export default {
  data() {
    return {
      meals: [],
      mealPlanId: 1
    };
  },
  methods: {
    handleChange(meals) {
      this.meals = meals;
    },
    async syncMealPlan() {
      // Prepare upsert data
      const upsertData = this.meals.map(meal => ({
        id: meal.id, // undefined for new items
        day_of_week: meal.day_of_week,
        meal_type: meal.meal_type,
        name: meal.name,
        // ... other fields
      }));

      try {
        const response = await fetch(
          `http://localhost:3000/meal-plans/${this.mealPlanId}/items/bulk`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: upsertData })
          }
        );
        
        const savedMeals = await response.json();
        this.meals = savedMeals; // Update with new IDs
        console.log('✅ Meal plan synced');
      } catch (error) {
        console.error('Failed:', error);
      }
    }
  }
};
</script>
```

---

## ⚠️ Important Notes

### 1. ID Handling

**Update:**
- Item có `id` và tồn tại trong meal plan → **UPDATE**
- Item có `id` nhưng không tồn tại → **CREATE** (id sẽ bị ignore)

**Create:**
- Item không có `id` → **CREATE**
- Item có `id` nhưng không tồn tại → **CREATE** (id sẽ bị ignore)

### 2. Required Fields

**For Update:**
- Chỉ cần `id` (các fields khác optional)

**For Create:**
- Cần: `day_of_week`, `meal_type`, `name`
- Optional: tất cả fields khác

### 3. Transaction Safety

- ✅ All items processed together
- ✅ If one item fails, entire request fails
- ✅ No partial updates/creates

---

## 🎯 Best Practices

### 1. Frontend State Management

```javascript
// Keep track of new vs existing items
const [meals, setMeals] = useState([]);

// Add new meal (no id)
const addMeal = (meal) => {
  setMeals([...meals, { ...meal }]); // No id
};

// Update existing meal (has id)
const updateMeal = (id, changes) => {
  setMeals(meals.map(m => 
    m.id === id ? { ...m, ...changes } : m
  ));
};

// Save all (upsert)
const saveAll = async () => {
  const upsertData = meals.map(m => ({
    id: m.id, // undefined for new items
    ...m
  }));
  
  const saved = await bulkUpsert(mealPlanId, upsertData);
  // Update local state with returned data (includes new IDs)
  setMeals(saved);
};
```

### 2. Optimistic Updates

```javascript
function optimisticUpsert(mealPlanId, items) {
  // Update UI immediately
  const previousState = meals.map(m => ({ ...m }));
  updateLocalMeals(items);
  
  try {
    const saved = await bulkUpsert(mealPlanId, items);
    // Update with server response (includes new IDs)
    setMeals(saved);
  } catch (error) {
    // Rollback on error
    setMeals(previousState);
    showError('Failed to save meal plan');
  }
}
```

### 3. Batch Processing

```javascript
// For large meal plans, split into batches
const batchSize = 50;
for (let i = 0; i < items.length; i += batchSize) {
  const batch = items.slice(i, i + batchSize);
  await bulkUpsert(mealPlanId, { items: batch });
}
```

---

## 📊 Complete API Reference

### Meal Items - Bulk Operations

| Method | Endpoint | Purpose | ID Required |
|--------|----------|---------|-------------|
| POST | `/meal-plans/:id/items/bulk` | Create only | ❌ No |
| PATCH | `/meal-plans/:id/items/bulk` | Update only | ✅ Yes |
| **PUT** | `/meal-plans/:id/items/bulk` | **Upsert** | ⚠️ **Optional** |

---

## ✅ Summary

### Features:

✅ **Upsert** - Vừa create vừa update
✅ **Flexible** - ID optional
✅ **Sync-friendly** - Perfect cho frontend sync
✅ **Replace** - Replace toàn bộ meal plan
✅ **Transaction safe** - All or nothing

### Benefits:

- ⚡ **One API** cho cả create và update
- 📅 **Easy sync** từ frontend
- 🔄 **Replace meal plan** dễ dàng
- 🎯 **Better UX** - không cần phân biệt create/update
- 📱 **Mobile friendly** - sync offline changes

### Use When:

- ✅ Sync meal plan từ frontend
- ✅ Replace toàn bộ meal plan
- ✅ Copy meals giữa các ngày
- ✅ Import và merge với existing meals
- ✅ Offline-first apps

**API is ready to use!** 🎉
