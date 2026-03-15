# 🚀 Quick Start: Exercise Images Migration

## TL;DR - Chạy Ngay

```bash
# 1. Backup (BẮT BUỘC!)
pg_dump -U postgres -d gym_management > backup.sql

# 2. Chạy migration
psql -U postgres -d gym_management -f Database/migration-exercises-images-to-jsonb.sql

# 3. Rebuild app
npm run build

# 4. Restart
npm run start:prod
```

## 📝 Thay Đổi Chính

| Trước | Sau |
|-------|-----|
| `image: string` | `images: ExerciseImage[]` |
| VARCHAR(500) | JSONB |
| 1 ảnh | Nhiều ảnh + metadata |

## 💻 API Example

### Create Exercise
```bash
curl -X POST http://localhost:3000/exercises \
  -H "Content-Type: application/json" \
  -d '{
    "name": {"en": "Squat", "vi": "Squat"},
    "category_id": 1,
    "images": [
      {"url": "https://..../squat-1.jpg", "order": 1, "caption": "Start"},
      {"url": "https://..../squat-2.jpg", "order": 2, "caption": "Bottom"}
    ]
  }'
```

### Update Images
```bash
curl -X PATCH http://localhost:3000/exercises/1 \
  -H "Content-Type: application/json" \
  -d '{
    "images": [
      {"url": "https://new-image.jpg", "order": 1}
    ]
  }'
```

## 🔍 Verify Migration

```sql
-- Quick check
SELECT id, name->>'en', images FROM exercises LIMIT 3;

-- Count
SELECT COUNT(*) FROM exercises WHERE images IS NOT NULL;
```

## 📚 Full Documentation

- 📖 Chi tiết: [`EXERCISE_IMAGES_MIGRATION.md`](./EXERCISE_IMAGES_MIGRATION.md)
- 📋 Tổng hợp: [`MIGRATION_SUMMARY.md`](./MIGRATION_SUMMARY.md)
- 🧪 Sample data: [`dummy-data-exercises-with-images.sql`](./dummy-data-exercises-with-images.sql)

## ⚡ Firebase Upload Example

```typescript
// Upload multiple images to Firebase
const uploadImages = async (files: File[], exerciseName: string) => {
  const uploadPromises = files.map(async (file, index) => {
    const path = `exercises/${exerciseName}/${index + 1}.jpg`;
    const ref = storageRef(storage, path);
    await uploadBytes(ref, file);
    return {
      url: await getDownloadURL(ref),
      order: index + 1
    };
  });
  return await Promise.all(uploadPromises);
};

// Use in create exercise
const images = await uploadImages(selectedFiles, 'bench-press');
await createExercise({ name, category_id, images });
```

## 🆘 Rollback

```sql
ALTER TABLE exercises ADD COLUMN image VARCHAR(500);
UPDATE exercises SET image = images->0->>'url';
ALTER TABLE exercises DROP COLUMN images;
```

---
✅ **Ready to go!** Xem full docs nếu cần thêm thông tin.

