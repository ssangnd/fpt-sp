# 🔄 Xóa 1 Ảnh + Thêm 1 Ảnh Mới - Workflow

## ❓ Câu Hỏi: 2 Ảnh Còn Lại Có Bị Ảnh Hưởng Không?

**Trả lời:** ✅ **KHÔNG bị ảnh hưởng!** Chỉ order thay đổi, files không đổi.

---

## 📊 Ví Dụ Cụ Thể

### Trạng Thái Ban Đầu
```json
{
  "id": 1,
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "images": [
    {"url": "https://storage.../image-A.jpg", "order": 1, "caption": "Start"},
    {"url": "https://storage.../image-B.jpg", "order": 2, "caption": "Mid"},
    {"url": "https://storage.../image-C.jpg", "order": 3, "caption": "End"}
  ]
}
```

**Có 3 ảnh:** A, B, C

---

## 🗑️ Bước 1: Xóa Image B

```bash
# Encode URL của image B
IMAGE_B_URL="https://storage.googleapis.com/.../image-B.jpg"
ENCODED=$(echo $IMAGE_B_URL | jq -sRr @uri)

# Delete
DELETE /exercises/1/images/$ENCODED
```

### Kết Quả Sau Xóa:
```json
{
  "id": 1,
  "images": [
    {"url": "https://storage.../image-A.jpg", "order": 1, "caption": "Start"},
    {"url": "https://storage.../image-C.jpg", "order": 2, "caption": "End"}
  ]
}
```

**Thay đổi:**
- ✅ Image B **XÓA** khỏi database
- ✅ Image B **XÓA** khỏi Firebase Storage
- ✅ Image A: **KHÔNG ĐỔI** (file giữ nguyên, order vẫn là 1)
- ✅ Image C: **File không đổi**, order tự động từ 3 → 2

---

## ➕ Bước 2: Thêm Image D

```bash
POST /exercises/1/images/add
Content-Type: multipart/form-data

-F "imageFiles=@new-image-D.jpg"
-F 'captions=["New angle"]'
```

### Kết Quả Sau Thêm:
```json
{
  "id": 1,
  "images": [
    {"url": "https://storage.../image-A.jpg", "order": 1, "caption": "Start"},
    {"url": "https://storage.../image-C.jpg", "order": 2, "caption": "End"},
    {"url": "https://storage.../image-D.jpg", "order": 3, "caption": "New angle"}
  ]
}
```

**Thay đổi:**
- ✅ Image D **THÊM MỚI** vào Firebase Storage
- ✅ Image D **THÊM** vào database với order = 3
- ✅ Image A: **KHÔNG ĐỔI** (file + order)
- ✅ Image C: **KHÔNG ĐỔI** (file + order)

---

## 📋 Tóm Tắt

| Ảnh | Ban Đầu | Sau Xóa B | Sau Thêm D | File Có Đổi? |
|-----|---------|-----------|------------|--------------|
| **A** | order: 1 | order: 1 | order: 1 | ❌ Không |
| **B** | order: 2 | ❌ Deleted | ❌ Deleted | ✅ Xóa khỏi Firebase |
| **C** | order: 3 | order: 2 | order: 2 | ❌ Không |
| **D** | - | - | order: 3 | ✅ Upload mới |

---

## ✅ Kết Luận

### 2 Ảnh Còn Lại (A & C):
- ✅ **Files KHÔNG bị động đến** (vẫn trên Firebase)
- ✅ **URLs KHÔNG thay đổi**
- ✅ **Captions KHÔNG thay đổi**
- ✅ **Chỉ có `order` tự động re-order**

### Ảnh Bị Xóa (B):
- ✅ Xóa khỏi database
- ✅ Xóa file khỏi Firebase Storage

### Ảnh Mới (D):
- ✅ Upload lên Firebase Storage
- ✅ Thêm vào database

---

## 🎯 Workflow Hoàn Chỉnh

### Option 1: Xóa Rồi Thêm (2 API Calls)

```typescript
// Step 1: Delete image B
await fetch(`/api/exercises/1/images/${encodeURIComponent(imageBUrl)}`, {
  method: 'DELETE'
});

// Step 2: Add image D
const formData = new FormData();
formData.append('imageFiles', newFile);
await fetch('/api/exercises/1/images/add', {
  method: 'POST',
  body: formData,
});
```

**Ưu điểm:**
- ✅ Rõ ràng từng bước
- ✅ Có thể rollback
- ✅ 2 ảnh còn lại an toàn

**Nhược điểm:**
- ❌ 2 API calls
- ❌ Có khoảng thời gian exercise chỉ có 2 ảnh

---

### Option 2: Reorder Sau Khi Xóa & Thêm

```typescript
// 1. Delete B
await deleteImage(imageBUrl);

// 2. Add D
await addImage(newFile);

// 3. Reorder if needed (optional)
await fetch('/api/exercises/1/images/reorder', {
  method: 'PATCH',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    imageOrders: [
      {url: imageAUrl, order: 1},
      {url: imageDUrl, order: 2}, // New image in middle
      {url: imageCUrl, order: 3},
    ]
  }),
});
```

---

### Option 3: Replace Tất Cả (1 API Call, Nhưng Mất 2 Ảnh Cũ)

```bash
# ⚠️ KHÔNG khuyến nghị cho use case này
PATCH /exercises/1
-F "imageFiles=@image-A.jpg"  # Phải upload lại
-F "imageFiles=@image-D.jpg"  # New
-F "imageFiles=@image-C.jpg"  # Phải upload lại
```

**Nhược điểm:**
- ❌ Phải upload lại A & C (lãng phí bandwidth)
- ❌ Xóa files cũ rồi upload lại (không cần thiết)

---

## 🎨 Frontend Example

### React Component

```tsx
function ImageManager({ exercise }: { exercise: Exercise }) {
  const [images, setImages] = useState(exercise.images);

  const handleDeleteImage = async (imageUrl: string) => {
    // Optimistic update
    setImages(images.filter(img => img.url !== imageUrl));

    try {
      const encoded = encodeURIComponent(imageUrl);
      const response = await fetch(`/api/exercises/${exercise.id}/images/${encoded}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      
      // Update with server response (re-ordered)
      setImages(result.images);
    } catch (error) {
      // Revert on error
      setImages(exercise.images);
      alert('Delete failed');
    }
  };

  const handleAddImage = async (file: File) => {
    const formData = new FormData();
    formData.append('imageFiles', file);

    try {
      const response = await fetch(`/api/exercises/${exercise.id}/images/add`, {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();
      
      // Update with new images
      setImages(result.images);
    } catch (error) {
      alert('Upload failed');
    }
  };

  return (
    <div>
      <h3>Images ({images.length})</h3>
      
      {/* Display images */}
      <div className="grid grid-cols-3 gap-4">
        {images.map((img) => (
          <div key={img.url} className="relative">
            <img src={img.url} alt={img.caption} />
            <span>Order: {img.order}</span>
            <button 
              onClick={() => handleDeleteImage(img.url)}
              className="absolute top-2 right-2 bg-red-500 text-white"
            >
              🗑️ Delete
            </button>
          </div>
        ))}
      </div>

      {/* Add new image */}
      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleAddImage(file);
        }}
      />
    </div>
  );
}
```

---

## 📊 Performance Impact

### Delete 1 Image:
- ⏱️ **~100-200ms** (delete from Firebase + update DB)
- 💾 **Bandwidth:** Minimal (chỉ xóa)
- 🔄 **Re-order:** Instant (chỉ update số)

### Add 1 Image:
- ⏱️ **~500-1000ms** (resize + upload + update DB)
- 💾 **Bandwidth:** ~500KB-2MB (tùy kích thước ảnh)
- 🔄 **Re-order:** Instant

### Total:
- ⏱️ **~600-1200ms** cho cả 2 operations
- 💾 **2 ảnh còn lại:** 0 bytes transferred

---

## ⚠️ Edge Cases

### Case 1: Xóa Ảnh Cuối Cùng
```
Before: [A, B, C]
Delete C
After: [A, B]  // A & B không đổi
```

### Case 2: Xóa Ảnh Đầu Tiên
```
Before: [A, B, C]
Delete A
After: [B (order:1), C (order:2)]  // Files không đổi, chỉ re-order
```

### Case 3: Xóa Tất Cả Rồi Thêm Mới
```
Before: [A, B, C]
Delete all → images: null
Add D → images: [D (order:1)]
```

---

## 💡 Best Practices

### 1. Confirm Before Delete
```tsx
const handleDelete = async (url: string) => {
  if (!confirm('Delete this image?')) return;
  await deleteImage(url);
};
```

### 2. Show Loading State
```tsx
const [deleting, setDeleting] = useState<string | null>(null);

const handleDelete = async (url: string) => {
  setDeleting(url);
  try {
    await deleteImage(url);
  } finally {
    setDeleting(null);
  }
};
```

### 3. Handle Errors Gracefully
```tsx
try {
  await deleteImage(url);
  toast.success('Image deleted');
} catch (error) {
  toast.error('Failed to delete image');
  // Revert UI
}
```

### 4. Optimistic Updates
```tsx
// Update UI immediately
setImages(images.filter(img => img.url !== url));

// Then call API
deleteImage(url).catch(() => {
  // Revert on error
  setImages(originalImages);
});
```

---

## ✅ Summary

### Câu Trả Lời Ngắn Gọn:

**Có 3 ảnh, xóa 1, thêm 1:**
- ✅ 2 ảnh còn lại **KHÔNG bị ảnh hưởng**
- ✅ Files vẫn trên Firebase
- ✅ URLs không đổi
- ✅ Chỉ `order` tự động re-order
- ✅ Ảnh bị xóa → xóa khỏi Firebase
- ✅ Ảnh mới → upload lên Firebase

### API Workflow:
```
1. DELETE /exercises/:id/images/:url  → Xóa 1 ảnh
2. POST /exercises/:id/images/add     → Thêm ảnh mới
```

**Kết quả:** 2 ảnh cũ an toàn, 1 ảnh mới được thêm! 🎉

