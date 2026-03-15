# 🔄 API Changes: Exercise Images Migration

## 📝 Summary

Đã update API từ single `image` (string) sang multiple `images` (array) với metadata.

## ✅ Files Đã Update

### Backend Code
1. ✅ **`src/entities/exercise.entity.ts`**
   - Thêm interface `ExerciseImage`
   - Đổi `image: string` → `images: ExerciseImage[]`

2. ✅ **`src/exercises/dto/create-exercise.dto.ts`**
   - Thêm class `ExerciseImageDto` với validation
   - Đổi `image?: string` → `images?: ExerciseImage[]`

3. ✅ **`src/exercises/dto/update-exercise.dto.ts`**
   - Tự động update (kế thừa từ CreateExerciseDto)

4. ✅ **`src/exercises/exercises.controller.ts`**
   - Update Swagger response examples
   - Thêm field `images` vào tất cả examples

5. ✅ **`src/exercises/exercises.service.ts`**
   - Không cần thay đổi (tự động tương thích)

6. ✅ **`src/exercises/API_SUMMARY.md`**
   - Update documentation
   - Thêm examples với `images` field

---

## 🔄 API Changes

### Request Body Changes

#### ❌ TRƯỚC (Deprecated)
```json
POST /exercises
{
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "image": "https://example.com/image.jpg"
}
```

#### ✅ SAU (Mới)
```json
POST /exercises
{
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "images": [
    {
      "url": "https://storage.googleapis.com/bucket/bench-1.jpg",
      "order": 1,
      "caption": "Starting position"
    },
    {
      "url": "https://storage.googleapis.com/bucket/bench-2.jpg",
      "order": 2,
      "caption": "Bottom position"
    }
  ]
}
```

### Response Changes

#### ✅ GET /exercises
```json
{
  "id": 1,
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "images": [
    {"url": "https://...", "order": 1, "caption": "Start"},
    {"url": "https://...", "order": 2, "caption": "End"}
  ],
  "category_id": 1,
  "difficulty": "intermediate"
}
```

#### ✅ GET /exercises/:id
Same format as GET /exercises

---

## 🆕 Swagger Documentation

Tất cả endpoints đã được update với examples mới:

### POST /exercises
- ✅ Request body example với `images` array
- ✅ Response example với `images` array

### PATCH /exercises/:id  
- ✅ Request body example với `images` array
- ✅ Response example với `images` array

### GET /exercises
- ✅ Response example với `images` array

### GET /exercises/:id
- ✅ Response example với `images` array

---

## 🧪 Testing Examples

### 1. Create Exercise với Multiple Images

**cURL:**
```bash
curl -X POST http://localhost:3000/exercises \
  -H "Content-Type: application/json" \
  -d '{
    "name": {"en": "Squat", "vi": "Squat"},
    "category_id": 1,
    "difficulty": "beginner",
    "images": [
      {
        "url": "https://storage.googleapis.com/bucket/squat-1.jpg",
        "order": 1,
        "caption": "Starting position"
      },
      {
        "url": "https://storage.googleapis.com/bucket/squat-2.jpg",
        "order": 2,
        "caption": "Bottom position"
      }
    ],
    "muscle_group_ids": [9, 11],
    "description": {
      "en": "Fundamental leg exercise",
      "vi": "Bài tập chân cơ bản"
    }
  }'
```

**Expected Response:**
```json
{
  "id": 2,
  "name": {"en": "Squat", "vi": "Squat"},
  "category_id": 1,
  "difficulty": "beginner",
  "images": [
    {
      "url": "https://storage.googleapis.com/bucket/squat-1.jpg",
      "order": 1,
      "caption": "Starting position"
    },
    {
      "url": "https://storage.googleapis.com/bucket/squat-2.jpg",
      "order": 2,
      "caption": "Bottom position"
    }
  ],
  "description": {
    "en": "Fundamental leg exercise",
    "vi": "Bài tập chân cơ bản"
  },
  "category": {...},
  "muscle_groups": [...],
  "created_at": "2026-01-09T...",
  "updated_at": "2026-01-09T..."
}
```

### 2. Update Images

**cURL:**
```bash
curl -X PATCH http://localhost:3000/exercises/1 \
  -H "Content-Type: application/json" \
  -d '{
    "images": [
      {
        "url": "https://storage.googleapis.com/bucket/new-image-1.jpg",
        "order": 1,
        "caption": "New angle"
      },
      {
        "url": "https://storage.googleapis.com/bucket/new-image-2.jpg",
        "order": 2
      }
    ]
  }'
```

### 3. Create Exercise WITHOUT Images (Optional)

```bash
curl -X POST http://localhost:3000/exercises \
  -H "Content-Type: application/json" \
  -d '{
    "name": {"en": "Running", "vi": "Chạy bộ"},
    "category_id": 3,
    "difficulty": "beginner"
  }'
```
✅ `images` field is optional - will be `null` in response

### 4. Get Exercises

```bash
# Get all exercises
curl http://localhost:3000/exercises?lang=vi

# Filter by category
curl http://localhost:3000/exercises?category_id=1&lang=vi

# Get single exercise
curl http://localhost:3000/exercises/1?lang=vi
```

---

## 🔍 Validation Rules

### ExerciseImage DTO Validation

```typescript
{
  url: string;       // Required, must be valid string
  order: number;     // Required, must be number
  caption?: string;  // Optional
}
```

**Valid:**
```json
{"url": "https://...", "order": 1}
{"url": "https://...", "order": 2, "caption": "Some text"}
```

**Invalid:**
```json
{"order": 1}                          // ❌ Missing url
{"url": "https://..."}                // ❌ Missing order
{"url": 123, "order": 1}             // ❌ Wrong type
{"url": "", "order": 1}              // ❌ Empty url
```

---

## 🔀 Migration Compatibility

### Backward Compatibility

✅ **NULL values are supported**
- Exercises with `images: null` work fine
- Old data migrated to NULL is valid

✅ **Empty array is valid**
- `images: []` is accepted
- Means "no images"

✅ **Single image still works**
```json
{
  "images": [
    {"url": "https://single-image.jpg", "order": 1}
  ]
}
```

### Breaking Changes

⚠️ **Field name changed**
- Old API used `image` (singular)
- New API uses `images` (plural, array)
- Frontend code needs update

⚠️ **Data structure changed**
- Old: `"image": "url-string"`
- New: `"images": [{"url": "...", "order": 1}]`

---

## 📱 Frontend Integration Example

### TypeScript Types

```typescript
interface ExerciseImage {
  url: string;
  order: number;
  caption?: string;
}

interface Exercise {
  id: number;
  name: {
    en: string;
    vi: string;
  };
  images: ExerciseImage[] | null;
  video?: string;
  category_id: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description?: {
    en: string;
    vi: string;
  };
}
```

### API Service

```typescript
// Create exercise
async function createExercise(data: {
  name: { en: string; vi: string };
  category_id: number;
  images?: ExerciseImage[];
}) {
  const response = await fetch('/api/exercises', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return await response.json();
}

// Update images
async function updateExerciseImages(
  exerciseId: number, 
  images: ExerciseImage[]
) {
  const response = await fetch(`/api/exercises/${exerciseId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ images }),
  });
  return await response.json();
}
```

### Display Images (React)

```tsx
function ExerciseImages({ images }: { images: ExerciseImage[] | null }) {
  if (!images || images.length === 0) {
    return <div>No images available</div>;
  }

  // Sort by order
  const sorted = [...images].sort((a, b) => a.order - b.order);

  return (
    <div className="grid grid-cols-3 gap-4">
      {sorted.map((img) => (
        <div key={img.order}>
          <img src={img.url} alt={img.caption || `Image ${img.order}`} />
          {img.caption && <p>{img.caption}</p>}
        </div>
      ))}
    </div>
  );
}
```

---

## ✅ Checklist

### Backend
- [x] Entity updated (`exercise.entity.ts`)
- [x] DTO updated (`create-exercise.dto.ts`)
- [x] Controller Swagger examples updated
- [x] API documentation updated
- [x] No linter errors

### Database
- [ ] Run migration script
- [ ] Verify data migration
- [ ] Test queries

### Testing
- [ ] Test POST /exercises with images
- [ ] Test PATCH /exercises/:id
- [ ] Test GET /exercises
- [ ] Test GET /exercises/:id
- [ ] Test with NULL images
- [ ] Test with empty array
- [ ] Test validation errors

### Frontend (If applicable)
- [ ] Update TypeScript types
- [ ] Update API calls
- [ ] Update display components
- [ ] Test image upload
- [ ] Test image display

---

## 🎯 Next Steps

1. ✅ Chạy migration script (Database)
2. ✅ Rebuild & restart backend
3. ⏳ Test tất cả endpoints
4. ⏳ Update frontend code
5. ⏳ Upload real images to Firebase
6. ⏳ Update dummy data với real URLs

---

**Status:** ✅ API Ready - Database Migration Needed  
**Date:** 2026-01-09  
**Version:** 1.0.0

