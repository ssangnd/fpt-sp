# 🍽️ Serving Column - Khẩu Phần Ăn

## ✅ Tổng Quan

Đã thêm cột `serving` vào bảng `meal_items` để chỉ định **khẩu phần/số lượng** của mỗi món ăn.

**Ví dụ:**
- "100g" - 100 gram
- "1 quả" - 1 quả (chuối, táo)
- "1 chén" - 1 chén (cơm, canh)
- "200ml" - 200 mililit (nước, sữa)
- "1 lát" - 1 lát (bánh mì)
- "2 quả trứng" - 2 quả trứng

---

## 📦 Những Gì Đã Làm

### 1. Database Migration ✅

**File:** `migration-add-serving-column.sql`

```sql
ALTER TABLE meal_items 
ADD COLUMN IF NOT EXISTS serving VARCHAR(100);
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
    serving VARCHAR(100),  -- NEW ⭐
    time TIME,
    calories INTEGER,
    protein FLOAT,
    carbs FLOAT,
    fat FLOAT,
    sodium FLOAT,
    image VARCHAR(500),
    note TEXT
);
```

### 3. Entity Update ✅

**File:** `src/entities/meal-item.entity.ts`

```typescript
@Entity('meal_items')
export class MealItem {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  serving: string;  // NEW ⭐

  @Column({ type: 'time', nullable: true })
  time: string;
  
  // ... other fields
}
```

### 4. DTO Update ✅

**File:** `src/meal-plans/dto/create-meal-item.dto.ts`

```typescript
@ApiProperty({ 
  required: false,
  description: 'Serving size/portion (e.g., "100g", "1 quả", "1 chén", "200ml", "1 lát")',
  example: '100g'
})
@IsOptional()
@IsString()
serving?: string;
```

---

## 🚀 Chạy Migration

### Option 1: Chạy migration file

```bash
# Connect to PostgreSQL
psql -U postgres -d phanpeak_gym

# Run migration
\i Database/migration-add-serving-column.sql

# Verify
\d meal_items
```

### Option 2: Chạy lệnh trực tiếp

```sql
ALTER TABLE meal_items ADD COLUMN IF NOT EXISTS serving VARCHAR(100);
```

---

## 📊 Serving Examples

### Common Serving Formats

| Category | Examples | Use Case |
|----------|----------|----------|
| **Weight** | `100g`, `150g`, `200g` | Thịt, cá, rau, yến mạch |
| **Count** | `1 quả`, `2 quả`, `3 quả` | Trái cây (chuối, táo, cam) |
| **Volume** | `200ml`, `250ml`, `1 cốc` | Nước, sữa, nước ép |
| **Container** | `1 chén`, `1 hộp`, `1 bát` | Cơm, canh, sữa chua |
| **Slice** | `1 lát`, `2 lát` | Bánh mì, phô mai |
| **Piece** | `1 củ`, `1 trái` | Khoai lang, khoai tây |
| **Combined** | `2 quả trứng`, `100g thịt + 1 chén cơm` | Món ăn phức tạp |

---

## 🎯 Use Cases

### 1. Create Meal với Serving

```bash
curl -X POST http://localhost:3000/meal-plans/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "day_of_week": "monday",
    "meal_type": "breakfast",
    "name": "Yến mạch + trứng luộc + chuối",
    "serving": "50g yến mạch + 2 quả trứng + 1 quả chuối",
    "time": "07:00",
    "calories": 450,
    "protein": 25,
    "carbs": 60,
    "fat": 10,
    "sodium": 75
  }'
```

### 2. Meal Plan với Serving Details

```json
{
  "day_of_week": "monday",
  "meals": [
    {
      "meal_type": "breakfast",
      "name": "Yến mạch + trứng luộc",
      "serving": "50g yến mạch + 2 quả trứng",
      "time": "07:00",
      "calories": 450,
      "protein": 25,
      "carbs": 60,
      "fat": 10
    },
    {
      "meal_type": "lunch",
      "name": "Cơm gạo lứt + ức gà + rau",
      "serving": "1 chén cơm + 150g ức gà + 200g rau",
      "time": "12:00",
      "calories": 600,
      "protein": 45,
      "carbs": 70,
      "fat": 12
    },
    {
      "meal_type": "snack",
      "name": "Chuối",
      "serving": "1 quả",
      "time": "10:00",
      "calories": 100,
      "carbs": 25
    },
    {
      "meal_type": "pre_workout",
      "name": "Protein shake",
      "serving": "1 scoop + 250ml nước",
      "time": "16:30",
      "calories": 250,
      "protein": 20,
      "carbs": 35
    }
  ]
}
```

---

## 📱 Frontend Display

### 1. Meal Card với Serving

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🍽️ Yến mạch + trứng luộc
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📏 Khẩu phần: 50g yến mạch + 2 quả trứng

⏰ Thời gian: 07:00

📊 Dinh dưỡng:
   Calories:  450 kcal
   Protein:    25 g
   Carbs:      60 g
   Fat:        10 g
   Sodium:     75 mg

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### 2. Shopping List Generator

```typescript
function generateShoppingList(meals: MealItem[]) {
  const ingredients = {};
  
  meals.forEach(meal => {
    if (meal.serving) {
      // Parse serving to extract ingredients
      const parts = meal.serving.split('+').map(s => s.trim());
      parts.forEach(part => {
        // Extract ingredient name and quantity
        const match = part.match(/(\d+)\s*(g|ml|quả|chén|lát|cốc|hộp|củ|trái)\s*(.+)/);
        if (match) {
          const [, quantity, unit, ingredient] = match;
          const key = ingredient.trim();
          if (!ingredients[key]) {
            ingredients[key] = { quantity: 0, unit };
          }
          ingredients[key].quantity += parseInt(quantity);
        }
      });
    }
  });
  
  return ingredients;
}

// Example output:
// {
//   "yến mạch": { quantity: 350, unit: "g" },
//   "trứng": { quantity: 14, unit: "quả" },
//   "chuối": { quantity: 7, unit: "quả" }
// }
```

### 3. Serving Input Component

```tsx
function ServingInput({ value, onChange }: Props) {
  const suggestions = [
    '100g', '150g', '200g',
    '1 quả', '2 quả', '3 quả',
    '1 chén', '1 hộp', '1 cốc',
    '200ml', '250ml', '500ml',
    '1 lát', '2 lát'
  ];

  return (
    <div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g., 100g, 1 quả, 1 chén"
        list="serving-suggestions"
      />
      <datalist id="serving-suggestions">
        {suggestions.map(s => (
          <option key={s} value={s} />
        ))}
      </datalist>
    </div>
  );
}
```

---

## 🎨 UI Examples

### Meal Display Component

```tsx
function MealCard({ meal }: { meal: MealItem }) {
  return (
    <div className="meal-card">
      <h3>{meal.name}</h3>
      
      {meal.serving && (
        <div className="serving">
          <span className="icon">📏</span>
          <span className="label">Khẩu phần:</span>
          <span className="value">{meal.serving}</span>
        </div>
      )}
      
      {meal.time && (
        <div className="time">
          <span className="icon">⏰</span>
          <span>{formatTime(meal.time)}</span>
        </div>
      )}
      
      <div className="nutrition">
        {meal.calories && <div>Calories: {meal.calories} kcal</div>}
        {meal.protein && <div>Protein: {meal.protein}g</div>}
        {meal.carbs && <div>Carbs: {meal.carbs}g</div>}
        {meal.fat && <div>Fat: {meal.fat}g</div>}
      </div>
    </div>
  );
}
```

### Meal Form Component

```tsx
function MealForm({ onSubmit }: Props) {
  const [form, setForm] = useState({
    name: '',
    serving: '',
    time: '',
    calories: '',
    // ... other fields
  });

  return (
    <form onSubmit={handleSubmit}>
      <input
        placeholder="Tên món ăn"
        value={form.name}
        onChange={(e) => setForm({...form, name: e.target.value})}
        required
      />
      
      <input
        placeholder="Khẩu phần (e.g., 100g, 1 quả, 1 chén)"
        value={form.serving}
        onChange={(e) => setForm({...form, serving: e.target.value})}
      />
      
      <input
        type="time"
        value={form.time}
        onChange={(e) => setForm({...form, time: e.target.value})}
      />
      
      {/* Other fields */}
      
      <button type="submit">Thêm món</button>
    </form>
  );
}
```

---

## 📊 Common Serving Patterns

### By Food Type

| Food Type | Common Serving | Example |
|-----------|---------------|---------|
| **Thịt/Cá** | `100g`, `150g`, `200g` | "150g ức gà" |
| **Trái cây** | `1 quả`, `2 quả` | "1 quả chuối" |
| **Cơm/Gạo** | `1 chén`, `100g` | "1 chén cơm" |
| **Rau củ** | `100g`, `200g`, `1 củ` | "200g rau xanh" |
| **Sữa/Nước** | `200ml`, `250ml`, `1 cốc` | "250ml sữa tươi" |
| **Bánh mì** | `1 lát`, `2 lát` | "2 lát bánh mì" |
| **Trứng** | `1 quả`, `2 quả` | "2 quả trứng" |
| **Yến mạch** | `50g`, `100g` | "50g yến mạch" |
| **Sữa chua** | `1 hộp`, `100g` | "1 hộp sữa chua" |
| **Khoai lang** | `1 củ`, `150g` | "1 củ khoai lang" |

### Combined Servings

For complex meals, combine multiple servings:

```
"50g yến mạch + 2 quả trứng + 1 quả chuối"
"1 chén cơm + 150g ức gà + 200g rau"
"1 scoop protein + 250ml nước"
"2 lát bánh mì + 1 quả trứng + 50g phô mai"
```

---

## 🔄 API Usage

### Create Meal với Serving

```bash
curl -X POST http://localhost:3000/meal-plans/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "day_of_week": "monday",
    "meal_type": "breakfast",
    "name": "Yến mạch + trứng luộc",
    "serving": "50g yến mạch + 2 quả trứng",
    "time": "07:00",
    "calories": 450,
    "protein": 25,
    "carbs": 60,
    "fat": 10
  }'
```

### Bulk Create với Serving

```bash
curl -X POST http://localhost:3000/meal-plans/1/items/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "day_of_week": "monday",
        "meal_type": "breakfast",
        "name": "Yến mạch + trứng",
        "serving": "50g yến mạch + 2 quả trứng",
        "time": "07:00",
        "calories": 450
      },
      {
        "day_of_week": "monday",
        "meal_type": "snack",
        "name": "Chuối",
        "serving": "1 quả",
        "time": "10:00",
        "calories": 100
      },
      {
        "day_of_week": "monday",
        "meal_type": "lunch",
        "name": "Cơm + ức gà",
        "serving": "1 chén cơm + 150g ức gà",
        "time": "12:00",
        "calories": 600
      }
    ]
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
  "serving": "50g yến mạch + 2 quả trứng",
  "time": "07:00:00",
  "calories": 450,
  "protein": 25,
  "carbs": 60,
  "fat": 10,
  "sodium": 75
}
```

---

## 💡 Best Practices

### 1. Consistent Format

**Recommended:**
- Use Vietnamese units: "quả", "chén", "cốc", "hộp"
- Or use metric: "g", "ml"
- Be consistent across meal plan

**Examples:**
```
✅ Good: "1 quả chuối", "150g ức gà", "1 chén cơm"
❌ Bad: "1 banana", "150 grams chicken", "1 bowl rice"
```

### 2. Clear and Specific

**Recommended:**
- Be specific about quantity
- Include unit of measurement
- For combined meals, list all components

**Examples:**
```
✅ Good: "50g yến mạch + 2 quả trứng + 1 quả chuối"
✅ Good: "1 chén cơm + 150g ức gà + 200g rau"
❌ Bad: "some oatmeal and eggs"
❌ Bad: "rice and chicken"
```

### 3. User-Friendly

**Recommended:**
- Use common household measurements
- Make it easy for clients to understand
- Provide examples in UI

**Examples:**
```
✅ Good: "1 chén" (easy to visualize)
✅ Good: "1 quả" (clear for fruits)
✅ Good: "200ml" (precise for liquids)
```

---

## 🧪 Testing

### Test Migration

```sql
-- Add test data with serving
INSERT INTO meal_items (
  meal_plan_id, day_of_week, meal_type, name, serving,
  calories, protein, carbs, fat
) VALUES 
  (1, 'monday', 'breakfast', 'Yến mạch + trứng', '50g yến mạch + 2 quả trứng', 450, 25, 60, 10),
  (1, 'monday', 'snack', 'Chuối', '1 quả', 100, 1, 25, 0),
  (1, 'monday', 'lunch', 'Cơm + ức gà', '1 chén cơm + 150g ức gà', 600, 45, 70, 12);

-- Query with serving
SELECT name, serving, calories, protein
FROM meal_items
WHERE meal_plan_id = 1
ORDER BY time;
```

### Test API

```bash
# Create meal with serving
curl -X POST http://localhost:3000/meal-plans/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "day_of_week": "monday",
    "meal_type": "breakfast",
    "name": "Test Meal",
    "serving": "100g"
  }'

# Get meals (should include serving)
curl http://localhost:3000/meal-plans/1/items
```

---

## ✅ Summary

### Đã Thêm:

✅ Cột `serving` (VARCHAR(100), nullable)
✅ Database migration
✅ Entity update
✅ DTO update (single & bulk)
✅ Swagger documentation
✅ Build thành công

### Benefits:

- 📏 **Clear portion sizes** - Clients know exactly how much to eat
- 🛒 **Shopping list** - Easy to generate shopping lists
- 📊 **Better tracking** - More accurate nutrition tracking
- 🎯 **User-friendly** - Easy to understand and follow
- 📱 **Better UX** - Clear meal instructions

### Meal Item Now Includes:

- ✅ Name
- ✅ **Serving** (NEW) ⭐
- ✅ Time
- ✅ Calories
- ✅ Protein, Carbs, Fat
- ✅ Sodium
- ✅ Note

**Next Steps:**
1. Chạy migration trong database
2. Restart server
3. Test trên Swagger UI
4. Frontend implement serving input/display
5. Add serving suggestions/autocomplete

Giờ client sẽ biết chính xác ăn bao nhiêu cho mỗi món! 🎉
