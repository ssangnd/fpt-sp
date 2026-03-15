# 🔄 Update Exercise API - Complete Guide

## ✅ PATCH /exercises/:id - Linh Hoạt & Mạnh Mẽ

Endpoint update exercise đã được cải tiến để hỗ trợ **3 cách update khác nhau**.

---

## 🎯 3 Cách Update

### 1️⃣ Update Với Upload Ảnh Mới (Multipart)

**Use Case:** Thay tất cả ảnh cũ bằng ảnh mới

```bash
curl -X PATCH http://localhost:3000/exercises/1 \
  -H "Content-Type: multipart/form-data" \
  -F "imageFiles=@new-image-1.jpg" \
  -F "imageFiles=@new-image-2.jpg" \
  -F "name_en=Updated Bench Press" \
  -F "difficulty=advanced" \
  -F 'captions=["New angle 1","New angle 2"]'
```

**Behavior:**
- ✅ Upload ảnh mới lên Firebase
- ✅ **XÓA** tất cả ảnh cũ từ Firebase Storage
- ✅ **REPLACE** images field trong database
- ✅ Update các fields khác nếu có
- ✅ Fields không cung cấp → giữ nguyên

**Response:**
```json
{
  "id": 1,
  "name": {"en": "Updated Bench Press", "vi": "Đẩy ngực"},
  "images": [
    {"url": "https://storage.../new-1.jpg", "order": 1, "caption": "New angle 1"},
    {"url": "https://storage.../new-2.jpg", "order": 2, "caption": "New angle 2"}
  ],
  "difficulty": "advanced"
}
```

---

### 2️⃣ Update Với URLs (JSON)

**Use Case:** Update ảnh với URLs có sẵn (không upload)

```bash
curl -X PATCH http://localhost:3000/exercises/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": {
      "en": "Updated Name",
      "vi": "Tên đã cập nhật"
    },
    "images": [
      {"url": "https://existing-url-1.jpg", "order": 1},
      {"url": "https://existing-url-2.jpg", "order": 2}
    ],
    "difficulty": "advanced"
  }'
```

**Behavior:**
- ✅ Update images với URLs mới
- ✅ **REPLACE** toàn bộ images array
- ✅ **KHÔNG** xóa files cũ từ Firebase (vì không biết có phải Firebase URLs không)
- ✅ Update các fields khác
- ✅ Fields không có → giữ nguyên

**Response:**
```json
{
  "id": 1,
  "name": {"en": "Updated Name", "vi": "Tên đã cập nhật"},
  "images": [
    {"url": "https://existing-url-1.jpg", "order": 1},
    {"url": "https://existing-url-2.jpg", "order": 2}
  ],
  "difficulty": "advanced"
}
```

---

### 3️⃣ Update Không Động Đến Ảnh (JSON)

**Use Case:** Chỉ update text/metadata, giữ nguyên ảnh

```bash
curl -X PATCH http://localhost:3000/exercises/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": {
      "en": "New Name Only",
      "vi": "Chỉ đổi tên"
    },
    "difficulty": "intermediate",
    "category_id": 2
  }'
```

**Behavior:**
- ✅ Update các fields được cung cấp
- ✅ **KHÔNG** động đến images (giữ nguyên)
- ✅ Fields không có → giữ nguyên

**Response:**
```json
{
  "id": 1,
  "name": {"en": "New Name Only", "vi": "Chỉ đổi tên"},
  "images": [
    {"url": "https://storage.../old-image.jpg", "order": 1}
  ],
  "difficulty": "intermediate",
  "category_id": 2
}
```

---

## 📊 So Sánh 3 Cách

| Cách | Content-Type | Images Behavior | Old Images | Use Case |
|------|--------------|-----------------|------------|----------|
| **Upload Files** | multipart/form-data | Replace all | Deleted from Firebase | Đổi ảnh hoàn toàn |
| **JSON with URLs** | application/json | Replace all | Not deleted | Dùng URLs có sẵn |
| **JSON no images** | application/json | Keep unchanged | Keep unchanged | Chỉ đổi text/metadata |

---

## 🎨 Frontend Examples

### React - Update With File Upload

```tsx
async function updateExerciseWithFiles(
  exerciseId: number,
  files: File[],
  updates: any
) {
  const formData = new FormData();
  
  // Add files
  files.forEach(f => formData.append('imageFiles', f));
  
  // Add other fields
  if (updates.name_en) formData.append('name_en', updates.name_en);
  if (updates.name_vi) formData.append('name_vi', updates.name_vi);
  if (updates.difficulty) formData.append('difficulty', updates.difficulty);
  
  const response = await fetch(`/api/exercises/${exerciseId}`, {
    method: 'PATCH',
    body: formData,
  });
  
  return await response.json();
}
```

### React - Update With JSON

```tsx
async function updateExercise(exerciseId: number, updates: any) {
  const response = await fetch(`/api/exercises/${exerciseId}`, {
    method: 'PATCH',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(updates),
  });
  
  return await response.json();
}

// Use case 1: Update with URLs
await updateExercise(1, {
  name: {en: 'New Name', vi: 'Tên mới'},
  images: [
    {url: 'https://...', order: 1}
  ]
});

// Use case 2: Update without touching images
await updateExercise(1, {
  difficulty: 'advanced',
  category_id: 2,
});
```

### React - Smart Update Component

```tsx
function UpdateExerciseForm({ exercise }: { exercise: Exercise }) {
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [keepOldImages, setKeepOldImages] = useState(true);

  const handleSubmit = async (formData: any) => {
    if (newFiles.length > 0) {
      // Option 1: Upload new files (replace old images)
      const form = new FormData();
      newFiles.forEach(f => form.append('imageFiles', f));
      form.append('name_en', formData.name_en);
      form.append('name_vi', formData.name_vi);
      
      return fetch(`/api/exercises/${exercise.id}`, {
        method: 'PATCH',
        body: form,
      });
    } else if (!keepOldImages && formData.imageUrls) {
      // Option 2: Update with URLs
      return fetch(`/api/exercises/${exercise.id}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: {en: formData.name_en, vi: formData.name_vi},
          images: formData.imageUrls.map((url, i) => ({url, order: i+1})),
        }),
      });
    } else {
      // Option 3: Don't touch images
      return fetch(`/api/exercises/${exercise.id}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: {en: formData.name_en, vi: formData.name_vi},
          // No images field
        }),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="name_en" defaultValue={exercise.name.en} />
      <input name="name_vi" defaultValue={exercise.name.vi} />
      
      <div>
        <label>
          <input 
            type="checkbox" 
            checked={keepOldImages}
            onChange={(e) => setKeepOldImages(e.target.checked)}
          />
          Keep existing images
        </label>
      </div>
      
      {!keepOldImages && (
        <input
          type="file"
          multiple
          onChange={(e) => setNewFiles(Array.from(e.target.files || []))}
        />
      )}
      
      <button type="submit">Update</button>
    </form>
  );
}
```

---

## 🔍 Behavior Details

### Fields Update Logic

| Field | Behavior |
|-------|----------|
| `name` | Partial update OK (can update only `en` or only `vi`) |
| `images` | Full replacement (provide complete array) |
| `category_id` | Update if provided, keep if not |
| `difficulty` | Update if provided, keep if not |
| `muscle_group_ids` | Full replacement (provide complete array) |
| `description` | Partial update OK |
| `video` | Update if provided, keep if not |

### Image Upload (Multipart)

```
1. Check if files uploaded
2. If YES:
   a. Get current exercise
   b. Delete old images from Firebase Storage
   c. Upload new files to Firebase
   d. Replace images array
3. Update other fields
4. Save to database
```

### JSON Update

```
1. Parse request body
2. Remove undefined fields
3. Update only provided fields
4. Keep unchanged fields as-is
```

---

## ⚠️ Important Notes

### 1. Replace vs Append

**PATCH với files = REPLACE tất cả ảnh**

Nếu muốn **ADD thêm** ảnh (không replace):
```bash
POST /exercises/:id/upload-images
-F "replace=false"
```

### 2. Deleting Old Images

**Multipart upload:**
- ✅ Tự động xóa ảnh cũ từ Firebase Storage
- ✅ Safe cleanup

**JSON with URLs:**
- ❌ Không xóa URLs cũ (không biết có phải Firebase không)
- ⚠️ Có thể để lại orphaned files

### 3. Partial Updates

```json
// ✅ OK - Only update name
{"name": {"en": "New Name"}}

// ✅ OK - Only update difficulty
{"difficulty": "advanced"}

// ✅ OK - Update multiple fields
{"name": {"en": "New"}, "difficulty": "advanced"}

// ⚠️ Images must be complete array
{"images": [{"url": "...", "order": 1}]}  // Replaces ALL
```

### 4. Validation

- ❌ Cannot upload files + provide images JSON (conflict)
- ❌ Invalid file types
- ❌ File size > 10MB
- ❌ More than 10 files

---

## 🧪 Testing Scenarios

### Scenario 1: Replace Images
```bash
# Upload 2 new images, exercise had 3 before
PATCH /exercises/1
-F "imageFiles=@new1.jpg"
-F "imageFiles=@new2.jpg"

# Result: Exercise has 2 images (new ones)
# Old 3 images deleted from Firebase
```

### Scenario 2: Update Name Only
```bash
# Keep all images, just change name
PATCH /exercises/1
{"name": {"en": "New Name", "vi": "Tên mới"}}

# Result: Name changed, images unchanged
```

### Scenario 3: Change Image URLs
```bash
# Replace with URLs (not upload)
PATCH /exercises/1
{"images": [{"url": "https://cdn.com/img.jpg", "order": 1}]}

# Result: Images array replaced with new URLs
# Old URLs still exist (not deleted)
```

### Scenario 4: Update Everything
```bash
# Multipart with files + all fields
PATCH /exercises/1
-F "imageFiles=@img.jpg"
-F "name_en=Complete Update"
-F "name_vi=Cập nhật toàn bộ"
-F "difficulty=advanced"
-F "category_id=2"

# Result: Everything updated, old images deleted
```

---

## 💡 Best Practices

### 1. Always Confirm Before Replacing Images

```tsx
const handleUpdateImages = async () => {
  if (!confirm('Replace all images? Old images will be deleted.')) {
    return;
  }
  await uploadNewImages();
};
```

### 2. Show Preview Before Update

```tsx
function ImageUpdatePreview({ oldImages, newFiles }) {
  return (
    <div>
      <h3>Current: {oldImages.length} images</h3>
      <h3>New: {newFiles.length} images</h3>
      <p>⚠️ Old images will be deleted</p>
    </div>
  );
}
```

### 3. Handle Errors Gracefully

```tsx
try {
  await updateExercise(id, data);
  toast.success('Updated!');
} catch (error) {
  if (error.status === 404) {
    toast.error('Exercise not found');
  } else if (error.status === 400) {
    toast.error('Invalid data');
  } else {
    toast.error('Update failed');
  }
}
```

### 4. Use Optimistic Updates

```tsx
// Update UI immediately
setExercise({...exercise, name: newName});

// Then call API
updateExercise(id, {name: newName})
  .catch(() => {
    // Revert on error
    setExercise(exercise);
  });
```

---

## 🎯 Quick Reference

### Update Text Only
```bash
PATCH /exercises/:id
Content-Type: application/json
{"name": {...}, "difficulty": "..."}
```

### Replace All Images (Upload)
```bash
PATCH /exercises/:id
Content-Type: multipart/form-data
imageFiles: [files]
```

### Replace Images (URLs)
```bash
PATCH /exercises/:id
Content-Type: application/json
{"images": [{url, order}]}
```

### Add Images (Don't Replace)
```bash
POST /exercises/:id/upload-images
replace: false
```

---

## ✅ Summary

| Operation | Endpoint | Method | Images Behavior |
|-----------|----------|--------|-----------------|
| Replace with upload | `/exercises/:id` | PATCH | Delete old + Upload new |
| Replace with URLs | `/exercises/:id` | PATCH | Replace array |
| Update no images | `/exercises/:id` | PATCH | Keep unchanged |
| Add images | `/exercises/:id/upload-images` | POST | Append to existing |
| Delete all | `/exercises/:id/images` | DELETE | Delete all |

---

**🎉 Flexible & Powerful Update API!**

