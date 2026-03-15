# 🖼️ Image Management API - Complete Guide

## 📋 Tổng Quan

API đầy đủ để quản lý ảnh exercises: **Upload, Update, Delete, Reorder**.

---

## 🎯 All Image Endpoints

| Method | Endpoint | Mô Tả |
|--------|----------|-------|
| POST | `/exercises/upload` | Tạo exercise + upload ảnh |
| POST | `/exercises/:id/upload-images` | Thêm/thay ảnh |
| DELETE | `/exercises/:id/images` | Xóa tất cả ảnh |
| DELETE | `/exercises/:id/images/:imageUrl` | Xóa 1 ảnh cụ thể |
| PATCH | `/exercises/:id/images/reorder` | Sắp xếp lại thứ tự ảnh |
| DELETE | `/exercises/:id` | Xóa exercise (tự động xóa ảnh) |

---

## 📝 Chi Tiết Từng Endpoint

### 1. 📤 Upload Ảnh Khi Tạo Exercise

```bash
POST /exercises/upload
Content-Type: multipart/form-data
```

**Form Fields:**
- `images`: file[] (required, max 10)
- `name_en`: string (required)
- `name_vi`: string (required)
- `category_id`: number (required)
- `difficulty`: string
- `captions`: JSON array
- `muscle_group_ids`: JSON array

**Example:**
```bash
curl -X POST http://localhost:3000/exercises/upload \
  -F "images=@image1.jpg" \
  -F "images=@image2.jpg" \
  -F "name_en=Bench Press" \
  -F "name_vi=Đẩy ngực" \
  -F "category_id=1" \
  -F 'captions=["Starting position","End position"]'
```

**Response:**
```json
{
  "id": 1,
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "images": [
    {"url": "https://storage.../1-uuid.jpg", "order": 1, "caption": "Starting position"},
    {"url": "https://storage.../2-uuid.jpg", "order": 2, "caption": "End position"}
  ]
}
```

---

### 2. ➕ Thêm/Thay Ảnh Cho Exercise Có Sẵn

```bash
POST /exercises/:id/upload-images
Content-Type: multipart/form-data
```

**Form Fields:**
- `images`: file[] (required, max 10)
- `replace`: boolean (true = thay tất cả, false = thêm vào)
- `captions`: JSON array

**Example - Thêm Ảnh:**
```bash
curl -X POST http://localhost:3000/exercises/1/upload-images \
  -F "images=@new-image.jpg" \
  -F "replace=false"
```

**Example - Thay Tất Cả:**
```bash
curl -X POST http://localhost:3000/exercises/1/upload-images \
  -F "images=@new1.jpg" \
  -F "images=@new2.jpg" \
  -F "replace=true"
```

**Response:**
```json
{
  "id": 1,
  "images": [
    {"url": "https://storage.../new1.jpg", "order": 1},
    {"url": "https://storage.../new2.jpg", "order": 2}
  ]
}
```

---

### 3. 🗑️ Xóa Tất Cả Ảnh

```bash
DELETE /exercises/:id/images
```

**Example:**
```bash
curl -X DELETE http://localhost:3000/exercises/1/images
```

**Response:**
```json
{
  "id": 1,
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "images": null
}
```

**Note:**
- ✅ Xóa files từ Firebase Storage
- ✅ Exercise vẫn còn, chỉ mất ảnh
- ✅ Set `images = null` trong database

---

### 4. 🗑️ Xóa 1 Ảnh Cụ Thể

```bash
DELETE /exercises/:id/images/:encodedImageUrl
```

**Example:**
```bash
# URL phải encode
IMAGE_URL="https://storage.googleapis.com/bucket/exercises/bench-press/1-uuid.jpg"
ENCODED_URL=$(echo $IMAGE_URL | jq -sRr @uri)

curl -X DELETE "http://localhost:3000/exercises/1/images/$ENCODED_URL"
```

**JavaScript Example:**
```javascript
const imageUrl = "https://storage.googleapis.com/bucket/exercises/bench-press/1-uuid.jpg";
const encodedUrl = encodeURIComponent(imageUrl);

await fetch(`/api/exercises/1/images/${encodedUrl}`, {
  method: 'DELETE'
});
```

**Response:**
```json
{
  "id": 1,
  "images": [
    {"url": "https://storage.../2-uuid.jpg", "order": 1}
  ]
}
```

**Note:**
- ✅ Xóa file từ Firebase Storage
- ✅ Tự động re-order các ảnh còn lại
- ✅ Nếu xóa ảnh cuối cùng → `images = null`

---

### 5. 🔄 Sắp Xếp Lại Thứ Tự Ảnh

```bash
PATCH /exercises/:id/images/reorder
Content-Type: application/json
```

**Body:**
```json
{
  "imageOrders": [
    {"url": "https://storage.../image2.jpg", "order": 1, "caption": "Now first"},
    {"url": "https://storage.../image1.jpg", "order": 2, "caption": "Now second"}
  ]
}
```

**Example:**
```bash
curl -X PATCH http://localhost:3000/exercises/1/images/reorder \
  -H "Content-Type: application/json" \
  -d '{
    "imageOrders": [
      {"url": "https://storage.../image2.jpg", "order": 1},
      {"url": "https://storage.../image1.jpg", "order": 2}
    ]
  }'
```

**Response:**
```json
{
  "id": 1,
  "images": [
    {"url": "https://storage.../image2.jpg", "order": 1},
    {"url": "https://storage.../image1.jpg", "order": 2}
  ]
}
```

**Note:**
- ✅ Không upload/download files
- ✅ Chỉ update order trong database
- ✅ Phải include tất cả ảnh hiện có
- ✅ Có thể update caption cùng lúc

---

### 6. 🗑️ Xóa Exercise (Auto Xóa Ảnh)

```bash
DELETE /exercises/:id
```

**Example:**
```bash
curl -X DELETE http://localhost:3000/exercises/1
```

**Note:**
- ✅ Tự động xóa tất cả ảnh từ Firebase Storage
- ✅ Xóa exercise khỏi database
- ✅ Non-blocking: Nếu xóa ảnh fail, vẫn xóa exercise

---

## 🎨 Frontend Examples

### React Component - Full Image Management

```tsx
import React, { useState } from 'react';

interface ExerciseImage {
  url: string;
  order: number;
  caption?: string;
}

function ExerciseImageManager({ exerciseId, images }: { 
  exerciseId: number; 
  images: ExerciseImage[] 
}) {
  const [imageList, setImageList] = useState(images);

  // 1. Thêm ảnh mới
  const handleAddImages = async (files: File[]) => {
    const formData = new FormData();
    files.forEach(f => formData.append('images', f));
    formData.append('replace', 'false');

    const response = await fetch(`/api/exercises/${exerciseId}/upload-images`, {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    setImageList(result.images);
  };

  // 2. Xóa 1 ảnh
  const handleDeleteImage = async (imageUrl: string) => {
    const encodedUrl = encodeURIComponent(imageUrl);
    const response = await fetch(`/api/exercises/${exerciseId}/images/${encodedUrl}`, {
      method: 'DELETE',
    });

    const result = await response.json();
    setImageList(result.images || []);
  };

  // 3. Xóa tất cả ảnh
  const handleDeleteAllImages = async () => {
    await fetch(`/api/exercises/${exerciseId}/images`, {
      method: 'DELETE',
    });

    setImageList([]);
  };

  // 4. Reorder ảnh (drag & drop)
  const handleReorder = async (newOrder: ExerciseImage[]) => {
    const imageOrders = newOrder.map((img, index) => ({
      url: img.url,
      order: index + 1,
      caption: img.caption,
    }));

    const response = await fetch(`/api/exercises/${exerciseId}/images/reorder`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageOrders }),
    });

    const result = await response.json();
    setImageList(result.images);
  };

  // 5. Thay tất cả ảnh
  const handleReplaceAll = async (files: File[]) => {
    const formData = new FormData();
    files.forEach(f => formData.append('images', f));
    formData.append('replace', 'true');

    const response = await fetch(`/api/exercises/${exerciseId}/upload-images`, {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    setImageList(result.images);
  };

  return (
    <div>
      <h3>Images ({imageList.length})</h3>
      
      {/* Display images */}
      <div className="grid grid-cols-3 gap-4">
        {imageList.map((img) => (
          <div key={img.url} className="relative">
            <img src={img.url} alt={img.caption} />
            <button onClick={() => handleDeleteImage(img.url)}>
              🗑️ Delete
            </button>
            <span>Order: {img.order}</span>
          </div>
        ))}
      </div>

      {/* Add images */}
      <input
        type="file"
        multiple
        onChange={(e) => handleAddImages(Array.from(e.target.files || []))}
      />

      {/* Delete all */}
      <button onClick={handleDeleteAllImages}>
        🗑️ Delete All Images
      </button>

      {/* Replace all */}
      <input
        type="file"
        multiple
        onChange={(e) => handleReplaceAll(Array.from(e.target.files || []))}
      />
    </div>
  );
}
```

---

## 📊 Use Cases

### Use Case 1: Tạo Exercise Với Ảnh
```
POST /exercises/upload
→ Exercise created with images
```

### Use Case 2: Thêm Ảnh Sau
```
POST /exercises (no images)
→ Exercise created
POST /exercises/:id/upload-images (replace=false)
→ Images added
```

### Use Case 3: Sửa Ảnh
```
Option A: Delete specific + Add new
DELETE /exercises/:id/images/:url
POST /exercises/:id/upload-images

Option B: Replace all
POST /exercises/:id/upload-images (replace=true)
```

### Use Case 4: Đổi Thứ Tự
```
PATCH /exercises/:id/images/reorder
→ Order changed (no file upload)
```

### Use Case 5: Xóa Tất Cả
```
DELETE /exercises/:id/images
→ All images deleted, exercise remains
```

### Use Case 6: Xóa Exercise
```
DELETE /exercises/:id
→ Exercise + all images deleted
```

---

## ⚠️ Validation & Errors

### File Upload Validation
- ❌ Max 10 images per request
- ❌ Max 10MB per file
- ❌ Only JPEG, PNG, WebP
- ❌ Invalid captions format

### Reorder Validation
- ❌ Missing images in imageOrders
- ❌ Extra images not in exercise
- ❌ Invalid order numbers

### Delete Validation
- ❌ Exercise not found
- ❌ Image URL not found
- ❌ Invalid URL encoding

---

## 🔒 Security

### Firebase Storage
- ✅ Files auto-deleted when removed from database
- ✅ Unique filenames prevent conflicts
- ✅ Public read, auth write

### API Security
- ✅ Validate file types
- ✅ Validate file sizes
- ✅ Sanitize filenames
- ✅ Validate URLs before delete

---

## 💡 Best Practices

### 1. Always Handle Errors
```typescript
try {
  await deleteImage(url);
} catch (error) {
  console.error('Failed to delete image:', error);
  alert('Delete failed. Please try again.');
}
```

### 2. Show Loading States
```typescript
const [deleting, setDeleting] = useState(false);

const handleDelete = async () => {
  setDeleting(true);
  try {
    await deleteImage(url);
  } finally {
    setDeleting(false);
  }
};
```

### 3. Confirm Before Delete
```typescript
const handleDeleteAll = async () => {
  if (!confirm('Delete all images?')) return;
  await deleteAllImages();
};
```

### 4. Optimistic Updates
```typescript
// Remove from UI immediately
setImages(images.filter(img => img.url !== urlToDelete));

// Then call API
deleteImage(urlToDelete).catch(() => {
  // Revert on error
  setImages(originalImages);
});
```

---

## 🧪 Testing Checklist

- [ ] Upload 1 image
- [ ] Upload multiple images (max 10)
- [ ] Upload with captions
- [ ] Add images to existing exercise
- [ ] Replace all images
- [ ] Delete 1 specific image
- [ ] Delete all images
- [ ] Reorder images
- [ ] Delete exercise (verify images deleted)
- [ ] Test validation errors
- [ ] Test with large files (>10MB)
- [ ] Test with wrong file types
- [ ] Test URL encoding/decoding

---

## ✅ Summary

| Operation | Endpoint | Files Upload? | Firebase Delete? |
|-----------|----------|---------------|------------------|
| Create + Upload | POST /exercises/upload | ✅ | - |
| Add Images | POST /:id/upload-images | ✅ | ❌ (if replace=false) |
| Replace All | POST /:id/upload-images | ✅ | ✅ (old images) |
| Delete One | DELETE /:id/images/:url | ❌ | ✅ |
| Delete All | DELETE /:id/images | ❌ | ✅ |
| Reorder | PATCH /:id/images/reorder | ❌ | ❌ |
| Delete Exercise | DELETE /:id | ❌ | ✅ |

---

**🎉 Complete Image Management System!**

