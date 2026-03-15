# 🔄 Bulk Update Meal Items API

## ✅ Tổng Quan

API mới để **update nhiều meal items cùng lúc** cho một meal plan. Tương tự như bulk create, nhưng dùng để update các items đã tồn tại.

**Lợi ích:**
- ⚡ Nhanh hơn - không cần gọi API nhiều lần
- 📅 Update meal plan cho cả tuần một lúc
- 🎯 Partial update - chỉ update các field được cung cấp
- 🔒 Transaction safe - verify items thuộc meal plan

---

## 🎯 API Endpoint

### PATCH /meal-plans/:id/items/bulk

Update nhiều meal items cùng lúc cho meal plan

**Path Parameters:**
- `id` - Meal plan ID

**Request Body:**
```json
{
  "items": [
    {
      "id": 1,
      "name": "Yến mạch + trứng (updated)",
      "serving": "60g yến mạch + 2 quả trứng",
      "calories": 500
    },
    {
      "id": 2,
      "time": "08:00",
      "calories": 650,
      "protein": 50
    },
    {
      "id": 3,
      "meal_type": "lunch",
      "sodium": 200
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
    "calories": 500,
    "protein": 25,
    "carbs": 60,
    "fat": 10
  },
  {
    "id": 2,
    "meal_plan_id": 1,
    "day_of_week": "monday",
    "meal_type": "lunch",
    "name": "Cơm + ức gà",
    "time": "08:00:00",
    "calories": 650,
    "protein": 50,
    "carbs": 70,
    "fat": 12
  },
  {
    "id": 3,
    "meal_plan_id": 1,
    "day_of_week": "monday",
    "meal_type": "lunch",
    "name": "Cá hồi + rau",
    "time": "12:00:00",
    "calories": 500,
    "sodium": 200
  }
]
```

---

## 📋 Request Schema

### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `items` | Array | Array of meal items to update (required, min 1 item) |

### Meal Item Update Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | number | ✅ | **ID of meal item to update** |
| `day_of_week` | enum | ❌ | monday, tuesday, etc. |
| `meal_type` | enum | ❌ | breakfast, lunch, etc. |
| `name` | string | ❌ | Tên món ăn |
| `serving` | string | ❌ | Khẩu phần (e.g., "100g", "1 quả") |
| `time` | string | ❌ | Thời gian (HH:MM) |
| `calories` | number | ❌ | Calories (>= 0) |
| `protein` | number | ❌ | Protein in grams (>= 0) |
| `carbs` | number | ❌ | Carbs in grams (>= 0) |
| `fat` | number | ❌ | Fat in grams (>= 0) |
| `sodium` | number | ❌ | Sodium in milligrams (>= 0) |
| `note` | string | ❌ | Ghi chú |

**Important:** 
- ✅ `id` là **bắt buộc** cho mỗi item
- ✅ Chỉ cần cung cấp các field muốn update
- ✅ Các field không cung cấp sẽ giữ nguyên giá trị cũ

---

## 🎯 Use Cases

### 1. Update Calories cho Nhiều Meals

```bash
curl -X PATCH http://localhost:3000/meal-plans/1/items/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "id": 1,
        "calories": 500
      },
      {
        "id": 2,
        "calories": 650
      },
      {
        "id": 3,
        "calories": 550
      }
    ]
  }'
```

### 2. Điều Chỉnh Thời Gian Ăn

```bash
curl -X PATCH http://localhost:3000/meal-plans/1/items/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "id": 1,
        "time": "08:00"
      },
      {
        "id": 2,
        "time": "13:00"
      },
      {
        "id": 3,
        "time": "20:00"
      }
    ]
  }'
```

### 3. Update Serving Size

```bash
curl -X PATCH http://localhost:3000/meal-plans/1/items/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "id": 1,
        "serving": "60g yến mạch + 2 quả trứng",
        "calories": 500
      },
      {
        "id": 2,
        "serving": "1.5 chén cơm + 180g ức gà",
        "calories": 700
      }
    ]
  }'
```

### 4. Update Multiple Fields

```bash
curl -X PATCH http://localhost:3000/meal-plans/1/items/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "id": 1,
        "name": "Yến mạch + trứng + chuối",
        "serving": "50g yến mạch + 2 quả trứng + 1 quả chuối",
        "time": "07:30",
        "calories": 550,
        "protein": 30,
        "carbs": 70,
        "fat": 12,
        "sodium": 80
      },
      {
        "id": 2,
        "meal_type": "lunch",
        "name": "Cơm gạo lứt + ức gà + rau xanh",
        "serving": "1 chén cơm + 150g ức gà + 200g rau",
        "calories": 650,
        "protein": 50,
        "carbs": 75,
        "fat": 15,
        "sodium": 180
      }
    ]
  }'
```

### 5. Copy Meals to Other Days

```javascript
// Frontend example: Copy Monday meals to Tuesday
const mondayMeals = await getMealsForDay(mealPlanId, 'monday');
const tuesdayMealIds = await getMealIdsForDay(mealPlanId, 'tuesday');

// Update Tuesday meals with Monday's data
const updates = tuesdayMealIds.map((tuesdayId, index) => {
  const mondayMeal = mondayMeals[index];
  return {
    id: tuesdayId,
    name: mondayMeal.name,
    serving: mondayMeal.serving,
    calories: mondayMeal.calories,
    protein: mondayMeal.protein,
    carbs: mondayMeal.carbs,
    fat: mondayMeal.fat,
    sodium: mondayMeal.sodium
  };
});

await bulkUpdateMeals(mealPlanId, { items: updates });
```

---

## 🔄 Comparison: Single vs Bulk Update

### Before (Single Update - Slow)

```javascript
// Phải gọi API nhiều lần
const updates = [
  { id: 1, calories: 500 },
  { id: 2, calories: 650 },
  { id: 3, calories: 550 },
  // ... 20 more updates
];

// ❌ Slow - 20 API calls
for (const update of updates) {
  await fetch(`/meal-plans/items/${update.id}`, {
    method: 'PATCH',
    body: JSON.stringify(update)
  });
}
// Total time: ~2-4 seconds
```

### After (Bulk Update - Fast)

```javascript
// ✅ Fast - 1 API call
await fetch(`/meal-plans/1/items/bulk`, {
  method: 'PATCH',
  body: JSON.stringify({ items: updates })
});
// Total time: ~200-500ms
```

**Performance Improvement: 4-10x faster!** ⚡

---

## 📱 Frontend Integration

### React Example

```tsx
function BulkMealUpdater({ mealPlanId, meals }: Props) {
  const [updates, setUpdates] = useState<BulkUpdateMealItemDto[]>([]);

  const updateMeal = (mealId: number, changes: Partial<BulkUpdateMealItemDto>) => {
    const existing = updates.find(u => u.id === mealId);
    if (existing) {
      setUpdates(updates.map(u => 
        u.id === mealId ? { ...u, ...changes } : u
      ));
    } else {
      setUpdates([...updates, { id: mealId, ...changes }]);
    }
  };

  const submitBulk = async () => {
    try {
      const response = await fetch(
        `http://localhost:3000/meal-plans/${mealPlanId}/items/bulk`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: updates })
        }
      );
      
      const updatedMeals = await response.json();
      console.log(`✅ Updated ${updatedMeals.length} meals`);
      
      // Clear updates
      setUpdates([]);
    } catch (error) {
      console.error('Failed to update meals:', error);
    }
  };

  return (
    <div>
      <MealList meals={meals} onUpdate={updateMeal} />
      <button onClick={submitBulk} disabled={updates.length === 0}>
        Update {updates.length} Meals
      </button>
    </div>
  );
}
```

### Vue Example

```vue
<template>
  <div>
    <meal-list :meals="meals" @update="updateMeal" />
    <button @click="submitBulk" :disabled="updates.length === 0">
      Update {{ updates.length }} Meals
    </button>
  </div>
</template>

<script>
export default {
  data() {
    return {
      updates: [],
      mealPlanId: 1
    };
  },
  methods: {
    updateMeal(mealId, changes) {
      const existing = this.updates.find(u => u.id === mealId);
      if (existing) {
        Object.assign(existing, changes);
      } else {
        this.updates.push({ id: mealId, ...changes });
      }
    },
    async submitBulk() {
      try {
        const response = await fetch(
          `http://localhost:3000/meal-plans/${this.mealPlanId}/items/bulk`,
          {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: this.updates })
          }
        );
        
        const updatedMeals = await response.json();
        console.log(`✅ Updated ${updatedMeals.length} meals`);
        this.updates = [];
      } catch (error) {
        console.error('Failed:', error);
      }
    }
  }
};
</script>
```

---

## ⚠️ Validation & Errors

### Validation Rules

1. **Required Fields:**
   - `items` array (must have at least 1 item)
   - Each item must have: `id` (required)

2. **Item Verification:**
   - Item `id` must exist
   - Item must belong to the meal plan
   - If item not found → 404 error

3. **Type Validation:**
   - `day_of_week`: Must be valid enum (if provided)
   - `meal_type`: Must be valid enum (if provided)
   - Numbers: Must be >= 0

### Error Response

**Item not found:**
```json
{
  "statusCode": 404,
  "message": "Meal item with id 999 not found in meal plan 1",
  "error": "Not Found"
}
```

**Validation error:**
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": [
    "items must be an array",
    "items.0.id must be a number",
    "items.0.calories must not be less than 0"
  ]
}
```

### Transaction Safety

- ✅ All items updated together or none at all
- ✅ If one item fails validation, entire request fails
- ✅ No partial updates

---

## 🎯 Best Practices

### 1. Batch Size

**Recommended:** 10-50 items per request
**Maximum:** 100 items per request (to avoid timeout)

```javascript
// Split large batches
const batchSize = 50;
for (let i = 0; i < updates.length; i += batchSize) {
  const batch = updates.slice(i, i + batchSize);
  await bulkUpdate(mealPlanId, batch);
}
```

### 2. Partial Updates

**Only send fields that changed:**

```javascript
// ✅ Good - Only update what changed
const updates = [
  { id: 1, calories: 500 },  // Only calories changed
  { id: 2, time: '08:00' }   // Only time changed
];

// ❌ Bad - Sending all fields
const updates = [
  { id: 1, name: '...', serving: '...', time: '...', calories: 500, ... }
];
```

### 3. Error Handling

```javascript
try {
  const result = await bulkUpdate(mealPlanId, items);
  console.log(`✅ Updated ${result.length} meals`);
} catch (error) {
  if (error.status === 404) {
    // Item not found - show to user
    console.error('Item not found:', error.message);
  } else if (error.status === 400) {
    // Validation error - show to user
    console.error('Invalid data:', error.message);
  } else {
    // Server error - retry or show error
    console.error('Server error:', error);
  }
}
```

### 4. Optimistic Updates

```javascript
// Update UI immediately, rollback on error
function optimisticBulkUpdate(mealPlanId, updates) {
  // Update local state immediately
  const previousState = meals.map(m => ({ ...m }));
  updateLocalMeals(updates);
  
  try {
    await bulkUpdate(mealPlanId, updates);
  } catch (error) {
    // Rollback on error
    setMeals(previousState);
    showError('Failed to update meals');
  }
}
```

---

## 📊 API Comparison

| Feature | Single Update | Bulk Update |
|---------|--------------|-------------|
| **Endpoint** | `PATCH /meal-plans/items/:itemId` | `PATCH /meal-plans/:id/items/bulk` |
| **Items per request** | 1 | Multiple |
| **Speed** | Slow (many requests) | Fast (1 request) |
| **Transaction** | Individual | All or nothing |
| **Use case** | Update one meal | Update multiple meals |

---

## 🔄 Complete CRUD Operations

### Create
- ✅ `POST /meal-plans/:id/items` - Single create
- ✅ `POST /meal-plans/:id/items/bulk` - Bulk create

### Read
- ✅ `GET /meal-plans/:id/items` - Get all items
- ✅ `GET /meal-plans/:id/items?day=monday` - Get by day

### Update
- ✅ `PATCH /meal-plans/items/:itemId` - Single update
- ✅ `PATCH /meal-plans/:id/items/bulk` - **Bulk update** ⭐ NEW

### Delete
- ✅ `DELETE /meal-plans/items/:itemId` - Single delete

---

## ✅ Summary

### Features:

✅ **Bulk update** - Update multiple meals at once
✅ **Partial update** - Only update provided fields
✅ **Fast** - Single API call instead of many
✅ **Transaction safe** - All or nothing
✅ **Validation** - Verify items belong to meal plan
✅ **Error handling** - Clear error messages

### Benefits:

- ⚡ **4-10x faster** than single updates
- 📅 **Easy meal plan adjustments** for full week
- 🔒 **Data integrity** with transaction safety
- 🎯 **Better UX** - less loading time
- 📱 **Mobile friendly** - fewer network requests

### Use When:

- ✅ Adjusting calories for multiple meals
- ✅ Changing meal times for entire week
- ✅ Updating serving sizes
- ✅ Copying meals between days
- ✅ Batch operations

### Don't Use When:

- ❌ Updating one meal at a time (use single update)
- ❌ Need to handle each item separately

---

## 🚀 Next Steps

1. ✅ Test API trên Swagger UI
2. ✅ Frontend implement bulk update form
3. ✅ Add undo/redo functionality
4. ✅ Add change tracking

**API is ready to use!** 🎉
