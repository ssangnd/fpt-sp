# 📦 Migration Summary: Exercise Images (VARCHAR → JSONB)

## ✅ Các File Đã Được Tạo/Cập Nhật

### 🆕 Files Mới
1. **`Database/migration-exercises-images-to-jsonb.sql`**
   - Script migration chính để convert database
   - Bao gồm backup instructions và rollback steps
   
2. **`Database/dummy-data-exercises-with-images.sql`**
   - Example data với multiple images
   - Dùng để test sau khi migration
   
3. **`Database/EXERCISE_IMAGES_MIGRATION.md`**
   - Documentation đầy đủ về migration
   - Hướng dẫn sử dụng API mới
   - Best practices với Firebase Storage
   - Examples code cho Frontend/Backend

4. **`Database/MIGRATION_SUMMARY.md`** (file này)
   - Tổng hợp tất cả thay đổi

### 🔄 Files Đã Cập Nhật

#### Backend Code
1. **`src/entities/exercise.entity.ts`**
   - Thêm interface `ExerciseImage`
   - Đổi `image: string` → `images: ExerciseImage[]`
   - Type: `@Column({ type: 'jsonb', nullable: true })`

2. **`src/exercises/dto/create-exercise.dto.ts`**
   - Thêm class `ExerciseImageDto` với validation
   - Đổi field `image?: string` → `images?: ExerciseImage[]`
   - Thêm example cho Swagger documentation

3. **`src/exercises/dto/update-exercise.dto.ts`**
   - Tự động kế thừa từ `CreateExerciseDto` (PartialType)
   - Không cần thay đổi gì thêm

#### Database Schema
4. **`Database/schema.sql`**
   - Đổi `image VARCHAR(500)` → `images JSONB`
   - Thêm COMMENT cho column mới

5. **`Database/dummy-data.sql`**
   - Update INSERT statement: `image` → `images`
   - Data vẫn là NULL (có thể update sau)

## 📋 Checklist Migration

### Trước Khi Migration
- [ ] Backup database: `pg_dump -U postgres -d gym_management > backup.sql`
- [ ] Test migration trên database development trước
- [ ] Review code changes
- [ ] Đọc documentation: `EXERCISE_IMAGES_MIGRATION.md`

### Chạy Migration
- [ ] Stop application server (nếu đang chạy production)
- [ ] Chạy migration script: 
  ```bash
  psql -U postgres -d gym_management -f Database/migration-exercises-images-to-jsonb.sql
  ```
- [ ] Verify migration thành công:
  ```sql
  SELECT id, name->>'en', images FROM exercises LIMIT 5;
  ```

### Sau Migration
- [ ] Pull code mới từ repo
- [ ] Install dependencies (nếu có): `npm install`
- [ ] Build application: `npm run build`
- [ ] Start server: `npm run start:prod`
- [ ] Test API endpoints:
  - GET `/exercises` - List exercises
  - GET `/exercises/:id` - Get single exercise
  - POST `/exercises` - Create with images
  - PATCH `/exercises/:id` - Update images

### Optional: Add Sample Images
- [ ] Chạy sample data (optional):
  ```bash
  psql -U postgres -d gym_management -f Database/dummy-data-exercises-with-images.sql
  ```
- [ ] Upload ảnh thật lên Firebase Storage
- [ ] Update database với real URLs

## 🎯 Breaking Changes

### API Request Format
**Trước:**
```json
{
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "image": "https://example.com/image.jpg"
}
```

**Sau:**
```json
{
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "images": [
    {"url": "https://example.com/image1.jpg", "order": 1},
    {"url": "https://example.com/image2.jpg", "order": 2}
  ]
}
```

### API Response Format
**Trước:**
```json
{
  "id": 1,
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "image": "https://example.com/image.jpg"
}
```

**Sau:**
```json
{
  "id": 1,
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "images": [
    {"url": "https://example.com/image1.jpg", "order": 1, "caption": "Start"}
  ]
}
```

## 🔧 Service/Controller Changes

**Không cần thay đổi** `exercises.service.ts` và `exercises.controller.ts` vì:
- Service chỉ làm việc với Entity
- Entity đã được update để dùng `images` field
- TypeORM tự động map JSONB ↔ TypeScript object
- Validation được handle bởi DTO

## 📱 Frontend Updates Required

Nếu bạn có frontend app, cần update:

1. **Type Definitions** (TypeScript)
```typescript
interface ExerciseImage {
  url: string;
  order: number;
  caption?: string;
}

interface Exercise {
  id: number;
  name: MultiLangText;
  images: ExerciseImage[]; // Changed from: image?: string
  // ... other fields
}
```

2. **API Calls**
```typescript
// Old
const data = { image: imageUrl };

// New
const data = { 
  images: [
    { url: imageUrl1, order: 1 },
    { url: imageUrl2, order: 2 }
  ] 
};
```

3. **Display Images**
```tsx
// Old
{exercise.image && <img src={exercise.image} />}

// New
{exercise.images?.map(img => (
  <img key={img.order} src={img.url} alt={img.caption} />
))}
```

## 🚀 Deployment Steps

### Development
```bash
# 1. Pull latest code
git pull origin main

# 2. Run migration
psql -U postgres -d gym_management_dev -f Database/migration-exercises-images-to-jsonb.sql

# 3. Rebuild & restart
npm run build
npm run start:dev
```

### Production
```bash
# 1. Backup first!
pg_dump -U postgres -d gym_management_prod > backup_$(date +%Y%m%d_%H%M%S).sql

# 2. Pull code
git pull origin main

# 3. Stop server
pm2 stop gym-api

# 4. Run migration
psql -U postgres -d gym_management_prod -f Database/migration-exercises-images-to-jsonb.sql

# 5. Build & start
npm run build
pm2 restart gym-api

# 6. Monitor logs
pm2 logs gym-api
```

## 📊 Database Size Impact

- **Before:** `image VARCHAR(500)` = ~500 bytes per exercise
- **After:** `images JSONB` = ~100-200 bytes per image object
  - 1 image: ~150 bytes
  - 3 images: ~450 bytes
  - 5 images: ~750 bytes

**Impact:** Minimal increase, JSONB is compressed efficiently by PostgreSQL

## 🔍 Verification Queries

### After Migration
```sql
-- Check migration success
SELECT 
  COUNT(*) as total,
  COUNT(images) as with_images,
  COUNT(*) - COUNT(images) as without_images
FROM exercises;

-- Check JSONB structure
SELECT 
  id,
  name->>'en' as name,
  jsonb_array_length(images) as image_count,
  jsonb_typeof(images) as data_type
FROM exercises
WHERE images IS NOT NULL
LIMIT 5;

-- Find exercises with multiple images
SELECT 
  id,
  name->>'en' as name,
  jsonb_array_length(images) as image_count
FROM exercises
WHERE jsonb_array_length(images) > 1;
```

## ⚠️ Known Issues & Solutions

### Issue 1: TypeORM không parse JSONB đúng
**Solution:** Đã set `type: 'jsonb'` trong entity, TypeORM tự động handle

### Issue 2: Validation error khi images = null
**Solution:** Đã set `@IsOptional()` trong DTO

### Issue 3: Frontend hiển thị undefined
**Solution:** Check `images?.length` trước khi map

## 📞 Support

Nếu có vấn đề:
1. Check migration logs
2. Verify database schema: `\d exercises`
3. Test API với Postman/Swagger
4. Check application logs
5. Rollback nếu cần (instructions trong migration script)

## 🎉 Benefits

✅ Hỗ trợ multiple images per exercise  
✅ Flexible metadata (order, caption)  
✅ Easy to extend (có thể thêm alt, dimensions, etc.)  
✅ PostgreSQL JSONB indexing & querying  
✅ Backward compatible (NULL images still work)  
✅ No breaking changes to other tables  

---

**Migration Date:** 2026-01-09  
**Version:** 1.0.0  
**Status:** ✅ Ready for Production

