# 🧂 Sodium Column - Theo Dõi Lượng Muối

## ✅ Tổng Quan

Đã thêm cột `sodium` vào bảng `meal_items` để theo dõi **lượng natri (muối)** trong chế độ ăn uống.

**Tại sao quan trọng:**
- 🩺 Kiểm soát huyết áp
- 💧 Cân bằng nước trong cơ thể
- 🏋️ Hiệu suất tập luyện
- ❤️ Sức khỏe tim mạch

---

## 📦 Những Gì Đã Làm

### 1. Database Migration ✅

**File:** `migration-add-sodium-column.sql`

```sql
ALTER TABLE meal_items 
ADD COLUMN IF NOT EXISTS sodium FLOAT CHECK (sodium >= 0);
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
    time TIME,
    calories INTEGER,
    protein FLOAT,
    carbs FLOAT,
    fat FLOAT,
    sodium FLOAT CHECK (sodium >= 0),  -- NEW ⭐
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
  
  @Column({ type: 'float', nullable: true })
  fat: number;

  @Column({ type: 'float', nullable: true })
  sodium: number;  // NEW ⭐ (in mg)

  @Column({ type: 'varchar', length: 500, nullable: true })
  image: string;
  
  // ... other fields
}
```

### 4. DTO Update ✅

**File:** `src/meal-plans/dto/create-meal-item.dto.ts`

```typescript
@ApiProperty({ 
  required: false,
  description: 'Sodium content in milligrams (mg). Recommended: 1500-2300mg/day',
  example: 150
})
@IsOptional()
@IsNumber()
@Min(0)
sodium?: number;
```

---

## 🚀 Chạy Migration

### Option 1: Chạy migration file

```bash
# Connect to PostgreSQL
psql -U postgres -d phanpeak_gym

# Run migration
\i Database/migration-add-sodium-column.sql

# Verify
\d meal_items
```

### Option 2: Chạy lệnh trực tiếp

```sql
ALTER TABLE meal_items ADD COLUMN IF NOT EXISTS sodium FLOAT CHECK (sodium >= 0);
```

---

## 📊 Sodium Guidelines

### Recommended Daily Intake

| Group | Recommended Sodium (mg/day) |
|-------|----------------------------|
| **General Adult** | 1,500 - 2,300 mg |
| **Athletes** | 2,000 - 3,000 mg |
| **High Blood Pressure** | < 1,500 mg |
| **Endurance Athletes** | 2,500 - 4,000 mg |

### Sodium Content in Common Foods

| Food | Serving | Sodium (mg) |
|------|---------|-------------|
| **Protein** |
| Ức gà nướng | 100g | 70-80 |
| Cá hồi nướng | 100g | 50-60 |
| Trứng luộc | 1 quả | 70 |
| Thịt bò nạc | 100g | 60 |
| **Carbs** |
| Cơm trắng | 1 chén | 5 |
| Yến mạch | 1 chén | 0-5 |
| Bánh mì trắng | 1 lát | 150 |
| Khoai lang | 1 củ | 70 |
| **Dairy** |
| Sữa chua | 1 hộp | 50-70 |
| Sữa tươi | 1 cốc | 100 |
| Phô mai | 30g | 200 |
| **Supplements** |
| Protein shake | 1 scoop | 100-200 |
| **Vegetables** |
| Salad rau | 1 chén | 10-20 |
| Rau xào | 1 chén | 50-100 |

---

## 🎯 Use Cases

### 1. Create Meal với Sodium

```bash
curl -X POST http://localhost:3000/meal-plans/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "day_of_week": "monday",
    "meal_type": "breakfast",
    "name": "Yến mạch + trứng luộc + chuối",
    "time": "07:00",
    "calories": 450,
    "protein": 25,
    "carbs": 60,
    "fat": 10,
    "sodium": 75,
    "note": "Low sodium breakfast"
  }'
```

### 2. Meal Plan với Sodium Tracking

```json
{
  "day_of_week": "monday",
  "meals": [
    {
      "meal_type": "breakfast",
      "name": "Yến mạch + trứng",
      "time": "07:00",
      "calories": 450,
      "protein": 25,
      "carbs": 60,
      "fat": 10,
      "sodium": 75
    },
    {
      "meal_type": "lunch",
      "name": "Cơm + ức gà + rau",
      "time": "12:00",
      "calories": 600,
      "protein": 45,
      "carbs": 70,
      "fat": 12,
      "sodium": 150
    },
    {
      "meal_type": "pre_workout",
      "name": "Chuối + Protein shake",
      "time": "16:30",
      "calories": 250,
      "protein": 20,
      "carbs": 35,
      "fat": 3,
      "sodium": 150
    },
    {
      "meal_type": "post_workout",
      "name": "Cơm + cá hồi + rau",
      "time": "19:00",
      "calories": 500,
      "protein": 40,
      "carbs": 60,
      "fat": 15,
      "sodium": 120
    }
  ],
  "daily_totals": {
    "calories": 1800,
    "protein": 130,
    "carbs": 225,
    "fat": 40,
    "sodium": 495
  }
}
```

---

## 📱 Frontend Display

### 1. Nutrition Facts Card

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Yến mạch + trứng luộc
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Calories        450 kcal
Protein          25 g
Carbs            60 g
Fat              10 g
Sodium           75 mg  ✅ Low

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### 2. Daily Sodium Tracker

```
📊 Daily Sodium Intake

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Current:  495 mg
Target:   2,000 mg
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[████░░░░░░░░░░░░░░░░] 25%

Status: ✅ On Track

Remaining: 1,505 mg
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### 3. Sodium Level Indicator

```typescript
function getSodiumLevel(sodium: number): string {
  if (sodium < 100) return '✅ Very Low';
  if (sodium < 200) return '✅ Low';
  if (sodium < 400) return '⚠️ Moderate';
  if (sodium < 600) return '⚠️ High';
  return '❌ Very High';
}

// Usage
getSodiumLevel(75);   // "✅ Very Low"
getSodiumLevel(150);  // "✅ Low"
getSodiumLevel(350);  // "⚠️ Moderate"
getSodiumLevel(700);  // "❌ Very High"
```

### 4. Weekly Sodium Chart

```typescript
function WeeklySodiumChart({ meals }: { meals: MealItem[] }) {
  const dailySodium = calculateDailySodium(meals);
  
  return (
    <div>
      <h3>Weekly Sodium Intake</h3>
      <BarChart data={dailySodium} target={2000} />
      <p>Average: {average(dailySodium)} mg/day</p>
      <p>Target: 2,000 mg/day</p>
    </div>
  );
}
```

---

## 🏋️ Sodium for Athletes

### Pre-Workout

**Timing:** 30-60 minutes before
**Sodium:** 200-500 mg

**Why:** 
- Giúp giữ nước trong cơ thể
- Tăng khả năng hấp thụ nước
- Cải thiện hiệu suất

**Example:**
```json
{
  "meal_type": "pre_workout",
  "name": "Chuối + Protein shake + 1 pinch salt",
  "sodium": 300,
  "note": "Added salt for hydration"
}
```

### During Workout (> 60 mins)

**Sodium:** 300-600 mg/hour

**Sports drinks:**
- Gatorade: 110 mg/240ml
- Pocari Sweat: 49 mg/100ml

### Post-Workout

**Timing:** Within 30-60 minutes
**Sodium:** 300-700 mg

**Why:**
- Phục hồi điện giải
- Giữ nước trong cơ
- Tăng hấp thụ dinh dưỡng

---

## 💡 Tips for Managing Sodium

### 1. Low Sodium Meals

```json
{
  "breakfast": {
    "name": "Yến mạch + chuối + hạnh nhân",
    "sodium": 10,
    "note": "Naturally low sodium"
  },
  "lunch": {
    "name": "Cơm gạo lứt + ức gà nướng + rau",
    "sodium": 150,
    "note": "No added salt"
  }
}
```

### 2. High Sodium Foods to Watch

⚠️ **Avoid or Limit:**
- Đồ ăn chế biến sẵn
- Fast food
- Nước sốt (soy sauce, fish sauce)
- Đồ hộp
- Thịt xông khói, xúc xích

### 3. Sodium Substitutes

✅ **Use Instead:**
- Herbs (thảo mộc)
- Spices (gia vị)
- Lemon juice
- Garlic, onion
- Black pepper

---

## 📊 API Response với Sodium

### Get Meal Items

```bash
curl http://localhost:3000/meal-plans/1/items?day=monday
```

**Response:**
```json
[
  {
    "id": 1,
    "meal_type": "breakfast",
    "name": "Yến mạch + trứng",
    "time": "07:00:00",
    "calories": 450,
    "protein": 25,
    "carbs": 60,
    "fat": 10,
    "sodium": 75,
    "note": "Low sodium breakfast"
  },
  {
    "id": 2,
    "meal_type": "lunch",
    "name": "Cơm + ức gà",
    "time": "12:00:00",
    "calories": 600,
    "protein": 45,
    "carbs": 70,
    "fat": 12,
    "sodium": 150
  }
]
```

### Daily Summary

```typescript
function calculateDailySodium(meals: MealItem[]): number {
  return meals.reduce((total, meal) => total + (meal.sodium || 0), 0);
}

// Usage
const meals = await getMealsForDay(1, 'monday');
const totalSodium = calculateDailySodium(meals);

console.log(`Total sodium: ${totalSodium} mg`);
// Total sodium: 495 mg

if (totalSodium > 2300) {
  console.warn('⚠️ High sodium intake!');
} else if (totalSodium < 1500) {
  console.warn('⚠️ Low sodium intake!');
} else {
  console.log('✅ Sodium intake is optimal');
}
```

---

## 🎨 UI Components

### Nutrition Label Component

```tsx
function NutritionLabel({ meal }: { meal: MealItem }) {
  return (
    <div className="nutrition-label">
      <h3>Nutrition Facts</h3>
      <div className="serving">{meal.name}</div>
      
      <div className="calories">
        <strong>Calories</strong> {meal.calories}
      </div>
      
      <div className="macros">
        <div>Protein: {meal.protein}g</div>
        <div>Carbs: {meal.carbs}g</div>
        <div>Fat: {meal.fat}g</div>
      </div>
      
      <div className="sodium">
        <strong>Sodium</strong> {meal.sodium}mg
        <span className={getSodiumClass(meal.sodium)}>
          {getSodiumLevel(meal.sodium)}
        </span>
      </div>
    </div>
  );
}
```

### Daily Progress Bar

```tsx
function DailySodiumProgress({ meals, target = 2000 }: Props) {
  const total = calculateDailySodium(meals);
  const percentage = (total / target) * 100;
  
  return (
    <div className="sodium-progress">
      <div className="header">
        <span>Sodium</span>
        <span>{total} / {target} mg</span>
      </div>
      <div className="progress-bar">
        <div 
          className="fill" 
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <div className="status">
        {percentage < 75 && '✅ On track'}
        {percentage >= 75 && percentage < 100 && '⚠️ Close to limit'}
        {percentage >= 100 && '❌ Over limit'}
      </div>
    </div>
  );
}
```

---

## ⚠️ Health Considerations

### High Sodium Risks

- 🩺 Tăng huyết áp
- 💧 Giữ nước (bloating)
- ❤️ Tăng nguy cơ tim mạch
- 🦴 Mất canxi

### Low Sodium Risks

- 😵 Chóng mặt
- 💪 Yếu cơ
- 🤢 Buồn nôn
- 🏃 Giảm hiệu suất tập luyện

### Optimal Range

**For most people:** 1,500 - 2,300 mg/day
**For athletes:** 2,000 - 3,000 mg/day (depending on activity level)

---

## 🧪 Testing

### Test Migration

```sql
-- Add test data
INSERT INTO meal_items (
  meal_plan_id, day_of_week, meal_type, name, 
  calories, protein, carbs, fat, sodium
) VALUES 
  (1, 'monday', 'breakfast', 'Yến mạch + trứng', 450, 25, 60, 10, 75),
  (1, 'monday', 'lunch', 'Cơm + ức gà', 600, 45, 70, 12, 150);

-- Query with sodium
SELECT name, calories, protein, carbs, fat, sodium
FROM meal_items
WHERE meal_plan_id = 1
ORDER BY time;
```

### Test API

```bash
# Create meal with sodium
curl -X POST http://localhost:3000/meal-plans/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "day_of_week": "monday",
    "meal_type": "breakfast",
    "name": "Test Meal",
    "sodium": 150
  }'

# Get meals (should include sodium)
curl http://localhost:3000/meal-plans/1/items
```

---

## ✅ Summary

### Đã Thêm:

✅ Cột `sodium` (FLOAT, nullable, >= 0)
✅ Database migration
✅ Entity update
✅ DTO update với validation
✅ Swagger documentation
✅ Build thành công

### Benefits:

- 🧂 Track sodium intake
- 🩺 Better health monitoring
- 🏋️ Optimize for athletes
- 📊 Complete nutrition tracking
- ❤️ Heart health awareness

### Nutrition Tracking Now Includes:

- ✅ Calories
- ✅ Protein
- ✅ Carbs
- ✅ Fat
- ✅ **Sodium** (NEW)

**Next Steps:**
1. Chạy migration trong database
2. Restart server
3. Test trên Swagger UI
4. Frontend implement sodium tracking UI
5. Add daily sodium summary reports
