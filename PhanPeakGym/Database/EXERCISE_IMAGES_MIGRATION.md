# Migration: Exercise Images - VARCHAR to JSONB Array

## 📋 Tổng Quan

Migration này chuyển đổi cột `image` (VARCHAR) sang `images` (JSONB array) trong bảng `exercises` để hỗ trợ lưu trữ nhiều ảnh cho mỗi bài tập.

## 🎯 Mục Đích

- Lưu trữ nhiều ảnh cho một bài tập thay vì chỉ 1 link
- Hỗ trợ thêm metadata: `order` (thứ tự hiển thị), `caption` (chú thích)
- Dễ dàng mở rộng thêm các thuộc tính khác trong tương lai (alt text, dimensions, etc.)

## 📊 Cấu Trúc Dữ Liệu

### Trước (VARCHAR):
```sql
image: 'https://storage.googleapis.com/bucket/exercise.jpg'
```

### Sau (JSONB Array):
```json
[
  {
    "url": "https://storage.googleapis.com/bucket/exercise-1.jpg",
    "order": 1,
    "caption": "Starting position"
  },
  {
    "url": "https://storage.googleapis.com/bucket/exercise-2.jpg",
    "order": 2,
    "caption": "End position"
  }
]
```

## 🚀 Cách Chạy Migration

### Bước 1: Backup Database (QUAN TRỌNG!)
```bash
# Backup toàn bộ database
pg_dump -U postgres -d gym_management > backup_before_migration.sql

# Hoặc chỉ backup bảng exercises
pg_dump -U postgres -d gym_management -t exercises > backup_exercises.sql
```

### Bước 2: Chạy Migration Script
```bash
psql -U postgres -d gym_management -f Database/migration-exercises-images-to-jsonb.sql
```

### Bước 3: Verify Migration
```sql
-- Kiểm tra tổng số bài tập
SELECT COUNT(*) as total_exercises FROM exercises;

-- Kiểm tra bài tập có ảnh
SELECT COUNT(*) as exercises_with_images FROM exercises WHERE images IS NOT NULL;

-- Xem mẫu dữ liệu đã migrate
SELECT 
  id, 
  name->>'en' as name_en, 
  jsonb_array_length(images) as image_count,
  images
FROM exercises 
WHERE images IS NOT NULL
LIMIT 5;
```

### Bước 4: Update Code và Deploy
1. Pull code mới nhất (đã có thay đổi entity và DTO)
2. Restart server
```bash
npm run build
npm run start:prod
```

## 📝 Sử Dụng API Mới

### Create Exercise với Multiple Images

**POST** `/exercises`

```json
{
  "name": {
    "en": "Bench Press",
    "vi": "Đẩy ngực"
  },
  "category_id": 1,
  "difficulty": "intermediate",
  "images": [
    {
      "url": "https://storage.googleapis.com/bucket/bench-press-1.jpg",
      "order": 1,
      "caption": "Starting position"
    },
    {
      "url": "https://storage.googleapis.com/bucket/bench-press-2.jpg",
      "order": 2,
      "caption": "Bottom position"
    },
    {
      "url": "https://storage.googleapis.com/bucket/bench-press-3.jpg",
      "order": 3,
      "caption": "End position"
    }
  ],
  "muscle_group_ids": [1, 3, 5],
  "description": {
    "en": "Classic chest exercise",
    "vi": "Bài tập ngực cổ điển"
  }
}
```

### Update Exercise Images

**PATCH** `/exercises/:id`

```json
{
  "images": [
    {
      "url": "https://storage.googleapis.com/bucket/new-image-1.jpg",
      "order": 1
    },
    {
      "url": "https://storage.googleapis.com/bucket/new-image-2.jpg",
      "order": 2
    }
  ]
}
```

### Response Example

```json
{
  "id": 1,
  "name": {
    "en": "Bench Press",
    "vi": "Đẩy ngực"
  },
  "images": [
    {
      "url": "https://storage.googleapis.com/bucket/bench-press-1.jpg",
      "order": 1,
      "caption": "Starting position"
    },
    {
      "url": "https://storage.googleapis.com/bucket/bench-press-2.jpg",
      "order": 2,
      "caption": "Bottom position"
    }
  ],
  "category_id": 1,
  "difficulty": "intermediate"
}
```

## 🔧 Query JSONB trong PostgreSQL

### Lấy URL của ảnh đầu tiên
```sql
SELECT id, name->>'en' as name, images->0->>'url' as first_image_url
FROM exercises
WHERE images IS NOT NULL;
```

### Đếm số lượng ảnh
```sql
SELECT id, name->>'en' as name, jsonb_array_length(images) as image_count
FROM exercises
WHERE images IS NOT NULL;
```

### Tìm bài tập có nhiều hơn 1 ảnh
```sql
SELECT id, name->>'en' as name, images
FROM exercises
WHERE jsonb_array_length(images) > 1;
```

### Tìm bài tập có ảnh với caption cụ thể
```sql
SELECT id, name->>'en' as name
FROM exercises
WHERE images @> '[{"caption": "Starting position"}]'::jsonb;
```

### Update một ảnh cụ thể trong array
```sql
-- Thêm ảnh mới vào cuối array
UPDATE exercises
SET images = images || '[{"url": "https://new-image.jpg", "order": 4}]'::jsonb
WHERE id = 1;

-- Xóa ảnh đầu tiên
UPDATE exercises
SET images = images - 0
WHERE id = 1;
```

## 🔄 Rollback (Nếu Cần)

Nếu cần rollback migration:

```sql
-- Tạo lại column image
ALTER TABLE exercises ADD COLUMN image VARCHAR(500);

-- Copy URL ảnh đầu tiên về column image
UPDATE exercises 
SET image = images->0->>'url' 
WHERE images IS NOT NULL AND jsonb_array_length(images) > 0;

-- Xóa column images
ALTER TABLE exercises DROP COLUMN images;
```

## 💡 Best Practices với Firebase Storage

### 1. Cấu trúc folder
```
exercises/
  ├── bench-press/
  │   ├── 1-start.jpg
  │   ├── 2-mid.jpg
  │   └── 3-end.jpg
  ├── squat/
  │   ├── 1-start.jpg
  │   └── 2-bottom.jpg
  └── deadlift/
      └── 1-form.jpg
```

### 2. Upload với Firebase Admin SDK (Backend)

```typescript
import * as admin from 'firebase-admin';

async function uploadExerciseImage(
  exerciseName: string, 
  imageFile: Express.Multer.File, 
  order: number
) {
  const bucket = admin.storage().bucket();
  const fileName = `exercises/${exerciseName}/${order}-${Date.now()}.jpg`;
  const file = bucket.file(fileName);
  
  await file.save(imageFile.buffer, {
    metadata: {
      contentType: imageFile.mimetype,
    },
  });
  
  // Make public or get signed URL
  await file.makePublic();
  const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
  
  return publicUrl;
}
```

### 3. Resize ảnh trước khi upload (Tiết kiệm bandwidth)

```typescript
import * as sharp from 'sharp';

async function resizeAndUpload(imageBuffer: Buffer) {
  // Resize to max width 800px
  const resizedBuffer = await sharp(imageBuffer)
    .resize(800, null, { 
      withoutEnlargement: true,
      fit: 'inside' 
    })
    .jpeg({ quality: 85 })
    .toBuffer();
  
  // Upload resizedBuffer...
}
```

## 📱 Frontend Example (React/Vue)

### Upload Multiple Images
```typescript
async function uploadExerciseImages(files: File[]) {
  const imagePromises = files.map(async (file, index) => {
    // Upload to Firebase
    const storageRef = ref(storage, `exercises/${exerciseId}/${index + 1}-${file.name}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    
    return {
      url,
      order: index + 1,
      caption: '' // User can add caption later
    };
  });
  
  const images = await Promise.all(imagePromises);
  
  // Create/Update exercise with images
  await fetch('/api/exercises', {
    method: 'POST',
    body: JSON.stringify({
      name: { en: 'Exercise Name', vi: 'Tên bài tập' },
      images,
      // ... other fields
    })
  });
}
```

## ⚠️ Lưu Ý

1. **Không lưu link folder Firebase** - Lưu từng URL riêng lẻ
2. **Validate số lượng ảnh** - Giới hạn tối đa 5-10 ảnh/bài tập
3. **Order phải unique** - Đảm bảo không có 2 ảnh cùng order
4. **Lazy load ảnh** - Chỉ load ảnh khi cần trên frontend
5. **Cache URL** - Firebase Storage URLs có thể cache lâu dài

## 📞 Hỗ Trợ

Nếu gặp vấn đề:
1. Check logs: `tail -f logs/app.log`
2. Verify database: Run verification queries above
3. Rollback nếu cần thiết

---

**Migration Version:** 1.0  
**Date:** 2026-01-09  
**Compatible with:** PostgreSQL 12+, NestJS 10+

