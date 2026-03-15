# 🎯 Unified Exercise API - Single Endpoint Design

## ✅ Đã Cải Tiến

Thay vì có 2 endpoints riêng biệt, giờ chỉ cần **1 endpoint duy nhất** linh hoạt!

---

## 🔄 Trước vs Sau

### ❌ Trước (2 Endpoints)
```
POST /exercises          → JSON only, images = URLs
POST /exercises/upload   → Form-data only, upload files
```
**Vấn đề:**
- User phải biết dùng endpoint nào
- Duplicate logic
- Không linh hoạt

### ✅ Sau (1 Endpoint Linh Hoạt)
```
POST /exercises → Accept cả JSON và Form-data
```
**Ưu điểm:**
- ✅ 1 endpoint cho mọi use case
- ✅ Tự động detect content type
- ✅ Linh hoạt: files, URLs, hoặc không có ảnh

---

## 🎯 POST /exercises - 3 Cách Dùng

### 1️⃣ Upload Files (Multipart Form-Data)

**Use Case:** Upload ảnh từ máy user

```bash
curl -X POST http://localhost:3000/exercises \
  -H "Content-Type: multipart/form-data" \
  -F "imageFiles=@image1.jpg" \
  -F "imageFiles=@image2.jpg" \
  -F "name_en=Bench Press" \
  -F "name_vi=Đẩy ngực" \
  -F "category_id=1" \
  -F "difficulty=intermediate" \
  -F 'captions=["Starting position","End position"]' \
  -F 'muscle_group_ids=[1,3,5]'
```

**Response:**
```json
{
  "id": 1,
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "images": [
    {"url": "https://storage.googleapis.com/.../1-uuid.jpg", "order": 1, "caption": "Starting position"},
    {"url": "https://storage.googleapis.com/.../2-uuid.jpg", "order": 2, "caption": "End position"}
  ]
}
```

**Note:** Backend tự động upload lên Firebase Storage

---

### 2️⃣ Với URLs Có Sẵn (JSON)

**Use Case:** Ảnh đã có sẵn trên Firebase/CDN

```bash
curl -X POST http://localhost:3000/exercises \
  -H "Content-Type: application/json" \
  -d '{
    "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
    "category_id": 1,
    "difficulty": "intermediate",
    "images": [
      {"url": "https://storage.googleapis.com/.../existing-1.jpg", "order": 1},
      {"url": "https://storage.googleapis.com/.../existing-2.jpg", "order": 2}
    ],
    "muscle_group_ids": [1, 3, 5]
  }'
```

**Response:**
```json
{
  "id": 2,
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "images": [
    {"url": "https://storage.googleapis.com/.../existing-1.jpg", "order": 1},
    {"url": "https://storage.googleapis.com/.../existing-2.jpg", "order": 2}
  ]
}
```

**Note:** Không upload, chỉ lưu URLs vào database

---

### 3️⃣ Không Có Ảnh (JSON)

**Use Case:** Tạo exercise trước, thêm ảnh sau

```bash
curl -X POST http://localhost:3000/exercises \
  -H "Content-Type: application/json" \
  -d '{
    "name": {"en": "Running", "vi": "Chạy bộ"},
    "category_id": 3,
    "difficulty": "beginner",
    "muscle_group_ids": [9, 10]
  }'
```

**Response:**
```json
{
  "id": 3,
  "name": {"en": "Running", "vi": "Chạy bộ"},
  "images": null
}
```

**Note:** `images = null`, có thể thêm sau bằng `POST /exercises/:id/upload-images`

---

## 🎨 Frontend Examples

### React - Upload Files

```tsx
function CreateExerciseWithFiles() {
  const handleSubmit = async (formData: FormData) => {
    // Add files
    selectedFiles.forEach(file => {
      formData.append('imageFiles', file);
    });

    // Add data
    formData.append('name_en', 'Bench Press');
    formData.append('name_vi', 'Đẩy ngực');
    formData.append('category_id', '1');
    formData.append('captions', JSON.stringify(['Start', 'End']));

    const response = await fetch('/api/exercises', {
      method: 'POST',
      body: formData, // Auto set Content-Type: multipart/form-data
    });

    return await response.json();
  };
}
```

### React - With URLs

```tsx
function CreateExerciseWithURLs() {
  const handleSubmit = async () => {
    const response = await fetch('/api/exercises', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        name: {en: 'Bench Press', vi: 'Đẩy ngực'},
        category_id: 1,
        images: [
          {url: 'https://existing-url-1.jpg', order: 1},
          {url: 'https://existing-url-2.jpg', order: 2},
        ],
      }),
    });

    return await response.json();
  };
}
```

### React - No Images

```tsx
function CreateExerciseNoImages() {
  const handleSubmit = async () => {
    const response = await fetch('/api/exercises', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        name: {en: 'Running', vi: 'Chạy bộ'},
        category_id: 3,
        // No images field
      }),
    });

    return await response.json();
  };
}
```

---

## 🔍 Backend Logic

### Cách Hoạt Động

```typescript
@Post()
@UseInterceptors(FilesInterceptor('imageFiles', 10))
async create(@Body() body: any, @UploadedFiles() files?: Express.Multer.File[]) {
  // 1. Check if files are uploaded
  if (files && files.length > 0) {
    // → Multipart form-data with files
    // → Upload to Firebase
    // → Build DTO with uploaded URLs
  } else {
    // → JSON request (with URLs or no images)
    // → Use body as-is
  }

  return this.exercisesService.create(createExerciseDto);
}
```

### Auto-Detection

| Content-Type | Files Present? | Behavior |
|--------------|----------------|----------|
| `multipart/form-data` | ✅ Yes | Upload to Firebase → Create |
| `multipart/form-data` | ❌ No | Parse form data → Create |
| `application/json` | N/A | Use body as-is → Create |

---

## 📊 Comparison Table

| Feature | Old Design | New Design |
|---------|------------|------------|
| **Endpoints** | 2 (`/exercises`, `/exercises/upload`) | 1 (`/exercises`) |
| **Upload Files** | `POST /exercises/upload` | `POST /exercises` (form-data) |
| **With URLs** | `POST /exercises` | `POST /exercises` (JSON) |
| **No Images** | `POST /exercises` | `POST /exercises` (JSON) |
| **Flexibility** | ❌ Must choose endpoint | ✅ Auto-detect |
| **Maintenance** | ❌ Duplicate logic | ✅ Single logic |

---

## 🧪 Testing

### Test 1: Upload Files
```bash
curl -X POST http://localhost:3000/exercises \
  -F "imageFiles=@test.jpg" \
  -F "name_en=Test" \
  -F "name_vi=Test" \
  -F "category_id=1"
```

### Test 2: With URLs
```bash
curl -X POST http://localhost:3000/exercises \
  -H "Content-Type: application/json" \
  -d '{"name":{"en":"Test","vi":"Test"},"category_id":1,"images":[{"url":"https://example.com/img.jpg","order":1}]}'
```

### Test 3: No Images
```bash
curl -X POST http://localhost:3000/exercises \
  -H "Content-Type: application/json" \
  -d '{"name":{"en":"Test","vi":"Test"},"category_id":1}'
```

---

## ✅ Benefits

### For Developers
- ✅ Easier to remember (1 endpoint)
- ✅ Less code duplication
- ✅ Flexible implementation
- ✅ Better maintainability

### For Users
- ✅ No confusion about which endpoint to use
- ✅ Works with any client (Postman, cURL, frontend)
- ✅ Consistent API design
- ✅ Future-proof

---

## 🎯 Complete API Summary

### Create Exercise
```
POST /exercises
→ Accept: JSON (with URLs or no images) OR Form-data (with files)
```

### Update Images
```
POST /exercises/:id/upload-images
→ Add or replace images
```

### Delete Images
```
DELETE /exercises/:id/images           → Delete all
DELETE /exercises/:id/images/:url      → Delete specific
```

### Reorder
```
PATCH /exercises/:id/images/reorder
→ Change order without upload
```

---

## 💡 Best Practices

### 1. Use Form-Data for File Upload
```javascript
const formData = new FormData();
formData.append('imageFiles', file);
formData.append('name_en', 'Exercise');

fetch('/api/exercises', {
  method: 'POST',
  body: formData, // Don't set Content-Type manually
});
```

### 2. Use JSON for URLs or No Images
```javascript
fetch('/api/exercises', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    name: {en: 'Exercise', vi: 'Bài tập'},
    images: [{url: 'https://...', order: 1}],
  }),
});
```

### 3. Handle Both Cases in Frontend
```typescript
async function createExercise(data: {
  name: {en: string; vi: string};
  files?: File[];
  imageUrls?: string[];
}) {
  if (data.files && data.files.length > 0) {
    // Upload files
    const formData = new FormData();
    data.files.forEach(f => formData.append('imageFiles', f));
    formData.append('name_en', data.name.en);
    formData.append('name_vi', data.name.vi);
    return fetch('/api/exercises', {method: 'POST', body: formData});
  } else {
    // JSON with URLs or no images
    return fetch('/api/exercises', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        name: data.name,
        images: data.imageUrls?.map((url, i) => ({url, order: i + 1})),
      }),
    });
  }
}
```

---

## 🎉 Summary

**1 Endpoint, 3 Use Cases, Infinite Flexibility!**

```
POST /exercises
├─ With Files      → Upload to Firebase
├─ With URLs       → Save URLs to DB
└─ No Images       → Create without images
```

**✅ Simpler, Cleaner, Better!**

