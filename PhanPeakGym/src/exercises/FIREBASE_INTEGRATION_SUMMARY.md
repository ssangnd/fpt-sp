# 🔥 Firebase Storage Integration - Complete

## ✅ Tổng Kết

Firebase Storage đã được tích hợp hoàn chỉnh vào hệ thống để upload và quản lý ảnh exercises.

## 📦 Files Đã Tạo

### Backend Implementation
1. **`src/config/firebase.config.ts`**
   - Firebase Admin SDK initialization
   - Service để quản lý Firebase Storage bucket
   - Auto-check credentials và handle errors gracefully

2. **`src/exercises/upload.service.ts`**
   - Upload multiple images to Firebase Storage
   - Auto-resize images (max 1200px width, 85% quality)
   - Delete old images khi replace
   - Validation: file size (max 10MB), file type (JPEG/PNG/WebP)
   - Generate unique filenames với UUID

3. **`src/exercises/exercises.controller.ts`** (Updated)
   - Added `POST /exercises/upload` - Create exercise với upload ảnh
   - Added `POST /exercises/:id/upload-images` - Add/replace images
   - Swagger documentation đầy đủ

4. **`src/exercises/exercises.module.ts`** (Updated)
   - Import MulterModule
   - Register FirebaseService và UploadService

### Documentation
5. **`FIREBASE_SETUP.md`**
   - Hướng dẫn setup Firebase project từ đầu
   - Config credentials, security rules
   - Testing guide với cURL và Postman

6. **`INSTALL_FIREBASE_DEPENDENCIES.md`**
   - List dependencies cần install
   - Verify installation

7. **`FIREBASE_STORAGE_GUIDE.md`** (Đã có sẵn)
   - Chi tiết về implementation
   - Frontend integration examples

---

## 🎯 API Endpoints Mới

### 1. Upload và Create Exercise

```bash
POST /exercises/upload
Content-Type: multipart/form-data
```

**Form Fields:**
- `images`: file[] (required, max 10 files, max 10MB each)
- `name_en`: string (required)
- `name_vi`: string (required)
- `category_id`: number (required)
- `difficulty`: 'beginner' | 'intermediate' | 'advanced'
- `description_en`: string
- `description_vi`: string
- `video`: string (URL)
- `captions`: JSON string array
- `muscle_group_ids`: JSON number array

**Example cURL:**
```bash
curl -X POST http://localhost:3000/exercises/upload \
  -F "images=@bench-press-1.jpg" \
  -F "images=@bench-press-2.jpg" \
  -F "name_en=Bench Press" \
  -F "name_vi=Đẩy ngực" \
  -F "category_id=1" \
  -F "difficulty=intermediate" \
  -F 'captions=["Starting position","Bottom position"]' \
  -F 'muscle_group_ids=[1,3,5]'
```

**Response:**
```json
{
  "id": 1,
  "name": {"en": "Bench Press", "vi": "Đẩy ngực"},
  "images": [
    {
      "url": "https://storage.googleapis.com/your-bucket/exercises/bench-press/1-uuid.jpg",
      "order": 1,
      "caption": "Starting position"
    },
    {
      "url": "https://storage.googleapis.com/your-bucket/exercises/bench-press/2-uuid.jpg",
      "order": 2,
      "caption": "Bottom position"
    }
  ],
  "category_id": 1,
  "difficulty": "intermediate"
}
```

---

### 2. Add/Replace Images

```bash
POST /exercises/:id/upload-images
Content-Type: multipart/form-data
```

**Form Fields:**
- `images`: file[] (required, max 10)
- `replace`: boolean (true = replace all, false = append)
- `captions`: JSON string array

**Example - Replace All Images:**
```bash
curl -X POST http://localhost:3000/exercises/1/upload-images \
  -F "images=@new-image-1.jpg" \
  -F "images=@new-image-2.jpg" \
  -F "replace=true" \
  -F 'captions=["New angle 1","New angle 2"]'
```

**Example - Add More Images:**
```bash
curl -X POST http://localhost:3000/exercises/1/upload-images \
  -F "images=@additional-image.jpg" \
  -F "replace=false"
```

---

## 🚀 Quick Start

### Bước 1: Setup Firebase

Đọc chi tiết trong `FIREBASE_SETUP.md`, tóm tắt:

1. Tạo Firebase project tại [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Firebase Storage
3. Download Service Account JSON
4. Add credentials vào `.env`:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
```

### Bước 2: Install Dependencies ✅

**Đã cài đặt:**
- ✅ firebase-admin
- ✅ sharp
- ✅ uuid
- ✅ @types/multer
- ✅ @types/uuid

### Bước 3: Start Server

```bash
npm run build
npm run start:dev
```

Check logs để verify Firebase initialized:
```
✅ Firebase Admin initialized successfully
```

### Bước 4: Test Upload

Dùng Postman hoặc cURL để test endpoint `/exercises/upload`

---

## 🔍 Features

### Image Processing
- ✅ Auto-resize to max 1200px width
- ✅ Convert to JPEG với 85% quality
- ✅ Optimize storage và bandwidth

### Validation
- ✅ Max 10 images per exercise
- ✅ Max 10MB per file
- ✅ Only JPEG, PNG, WebP allowed
- ✅ Validate captions format

### Storage Organization
```
Firebase Storage:
└── exercises/
    ├── bench-press/
    │   ├── 1-abc123.jpg
    │   └── 2-def456.jpg
    ├── squat/
    │   ├── 1-xyz789.jpg
    │   └── 2-uvw456.jpg
    └── deadlift/
        └── 1-rst123.jpg
```

### Error Handling
- ✅ Graceful fallback nếu Firebase không config
- ✅ Detailed error messages
- ✅ Auto-delete old images khi replace
- ✅ Continue nếu delete fails (non-blocking)

---

## 📝 Environment Variables

Required in `.env`:
```env
# Firebase Storage Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
```

**⚠️ Important:**
- Private key phải có dấu ngoặc kép
- Giữ nguyên `\n` trong private key
- Không commit `.env` vào Git

---

## 🧪 Testing Checklist

- [ ] Setup Firebase credentials trong `.env`
- [ ] Start server và check logs
- [ ] Test POST /exercises/upload với 1 image
- [ ] Test POST /exercises/upload với multiple images
- [ ] Test với captions
- [ ] Test với muscle_group_ids
- [ ] Verify images trong Firebase Console
- [ ] Test public URLs của images
- [ ] Test POST /exercises/:id/upload-images (append)
- [ ] Test POST /exercises/:id/upload-images (replace)
- [ ] Test validation errors (file too large, wrong type)
- [ ] Test max 10 images limit

---

## 🎨 Frontend Integration

### Upload Form Example (React)

```tsx
function ExerciseUploadForm() {
  const [files, setFiles] = useState<File[]>([]);
  const [captions, setCaptions] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    formData.append('name_en', 'Bench Press');
    formData.append('name_vi', 'Đẩy ngực');
    formData.append('category_id', '1');
    formData.append('difficulty', 'intermediate');
    formData.append('captions', JSON.stringify(captions));

    const response = await fetch('/api/exercises/upload', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    console.log('Exercise created:', result);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => setFiles(Array.from(e.target.files || []))}
      />
      {/* Other form fields... */}
      <button type="submit">Upload & Create</button>
    </form>
  );
}
```

---

## 💰 Cost Estimate

Firebase Storage Free Tier:
- ✅ 5GB storage
- ✅ 1GB/day transfer
- ✅ 50K/day operations

Typical usage (1000 exercises, 3 images each):
- Storage: ~3GB (giả sử mỗi ảnh ~1MB)
- Transfer: Depends on traffic
- Operations: Create + Read operations

**→ Free tier đủ cho MVP và testing!**

---

## 🛠️ Troubleshooting

### Issue: "Firebase credentials not found"
```
⚠️  Firebase credentials not found in environment variables
```
**Solution:** Add credentials vào `.env` và restart server

### Issue: "Permission denied"
**Solution:** Check Firebase Security Rules, ensure service account có quyền write

### Issue: "File too large"
**Solution:** Max 10MB per file. Resize image trước khi upload

### Issue: Images không public
**Solution:** Code đã gọi `file.makePublic()`. Check Firebase Console xem file có icon "Public"

### Issue: "Operation not permitted"
**Solution:** Chạy npm install với proper permissions: `npm install --legacy-peer-deps`

---

## 📚 Related Documentation

- `FIREBASE_SETUP.md` - Setup guide chi tiết
- `FIREBASE_STORAGE_GUIDE.md` - Technical implementation
- `Database/EXERCISE_IMAGES_MIGRATION.md` - Database migration
- `src/exercises/API_CHANGES_IMAGES.md` - API changes detail

---

## ✅ Status

**Implementation:** ✅ Complete  
**Testing:** ⏳ Pending Firebase setup  
**Documentation:** ✅ Complete  
**Dependencies:** ✅ Installed  

---

**Next Steps:**
1. Setup Firebase project và credentials
2. Test upload endpoints
3. Integrate with frontend

🎉 **Firebase Storage Integration hoàn tất!**

