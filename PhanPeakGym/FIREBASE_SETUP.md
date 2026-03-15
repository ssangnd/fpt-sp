# 🔥 Firebase Storage Setup Guide

## 📋 Bước 1: Tạo Firebase Project

1. Truy cập [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** hoặc **"Thêm dự án"**
3. Nhập tên project (ví dụ: `gym-management`)
4. Tắt Google Analytics (optional, có thể bật sau)
5. Click **"Create project"**

## 🔑 Bước 2: Lấy Service Account Credentials

### 2.1. Vào Project Settings
1. Click vào **⚙️ biểu tượng Settings** bên cạnh "Project Overview"
2. Chọn **"Project settings"**

### 2.2. Tạo Service Account
1. Chọn tab **"Service accounts"**
2. Click **"Generate new private key"**
3. Confirm bằng cách click **"Generate key"**
4. File JSON sẽ được download về máy

### 2.3. Extract Thông Tin Từ File JSON
Mở file JSON vừa download, bạn sẽ thấy:

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com",
  "client_id": "...",
  "auth_uri": "...",
  "token_uri": "...",
  "auth_provider_x509_cert_url": "...",
  "client_x509_cert_url": "..."
}
```

## 📦 Bước 3: Enable Firebase Storage

1. Trong Firebase Console, chọn **"Build" > "Storage"** từ menu bên trái
2. Click **"Get started"**
3. Chọn **"Start in production mode"** (sẽ config rules sau)
4. Chọn location gần bạn nhất (ví dụ: `asia-southeast1` cho Singapore)
5. Click **"Done"**

## 🔒 Bước 4: Cấu Hình Security Rules

1. Vẫn trong Storage, chọn tab **"Rules"**
2. Paste rules sau:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Exercises folder
    match /exercises/{exerciseName}/{imageId} {
      // Allow public read
      allow read: if true;
      
      // Only authenticated users can write (backend with service account)
      allow write: if request.auth != null;
      
      // Limit file size to 10MB
      allow write: if request.resource.size < 10 * 1024 * 1024;
      
      // Only allow images
      allow write: if request.resource.contentType.matches('image/.*');
    }
  }
}
```

3. Click **"Publish"**

## ⚙️ Bước 5: Cấu Hình Backend

### 5.1. Copy Credentials Vào .env

Mở file `.env` trong project và thêm:

```env
# Firebase Storage Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
```

**⚠️ LƯU Ý QUAN TRỌNG:**
- `FIREBASE_PRIVATE_KEY` phải để trong dấu **ngoặc kép**
- Giữ nguyên các `\n` trong private key
- Storage bucket thường có format: `project-id.appspot.com`

### 5.2. Ví Dụ Thực Tế

```env
FIREBASE_PROJECT_ID=gym-management-abc123
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xyz@gym-management-abc123.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n"
FIREBASE_STORAGE_BUCKET=gym-management-abc123.appspot.com
```

## 📦 Bước 6: Cài Đặt Dependencies

```bash
# Install Firebase Admin SDK
npm install firebase-admin

# Install Sharp (image processing)
npm install sharp

# Install UUID (unique file names)
npm install uuid
npm install --save-dev @types/uuid

# Install Multer types (file upload)
npm install --save-dev @types/multer
```

## ▶️ Bước 7: Start Server

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

Kiểm tra logs để đảm bảo Firebase đã khởi tạo thành công:
```
✅ Firebase Admin initialized successfully
```

## 🧪 Bước 8: Test Upload

### 8.1. Dùng cURL

```bash
curl -X POST http://localhost:3000/exercises/upload \
  -F "images=@/path/to/image1.jpg" \
  -F "images=@/path/to/image2.jpg" \
  -F "name_en=Bench Press" \
  -F "name_vi=Đẩy ngực" \
  -F "category_id=1" \
  -F "difficulty=intermediate" \
  -F 'captions=["Starting position","End position"]'
```

### 8.2. Dùng Postman

1. **Method:** POST
2. **URL:** `http://localhost:3000/exercises/upload`
3. **Body:** form-data
   - `images`: [file] (chọn multiple files)
   - `name_en`: "Bench Press"
   - `name_vi`: "Đẩy ngực"
   - `category_id`: 1
   - `difficulty`: "intermediate"
   - `captions`: ["Start", "End"]

### 8.3. Expected Response

```json
{
  "id": 1,
  "name": {
    "en": "Bench Press",
    "vi": "Đẩy ngực"
  },
  "images": [
    {
      "url": "https://storage.googleapis.com/your-bucket/exercises/bench-press/1-uuid.jpg",
      "order": 1,
      "caption": "Starting position"
    },
    {
      "url": "https://storage.googleapis.com/your-bucket/exercises/bench-press/2-uuid.jpg",
      "order": 2,
      "caption": "End position"
    }
  ],
  "category_id": 1,
  "difficulty": "intermediate"
}
```

## 🔍 Bước 9: Verify Trong Firebase Console

1. Vào **Firebase Console > Storage**
2. Bạn sẽ thấy folder structure:
   ```
   exercises/
     └── bench-press/
         ├── 1-abc123.jpg
         └── 2-def456.jpg
   ```
3. Click vào file để xem preview và get public URL

## 🎯 API Endpoints Đã Có

### 1. Upload và Create Exercise
```
POST /exercises/upload
Content-Type: multipart/form-data

- images: file[] (max 10)
- name_en: string
- name_vi: string
- category_id: number
- difficulty?: string
- captions?: JSON array
- muscle_group_ids?: JSON array
```

### 2. Add Images Vào Exercise Existing
```
POST /exercises/:id/upload-images
Content-Type: multipart/form-data

- images: file[] (max 10)
- replace?: boolean (true = replace all, false = append)
- captions?: JSON array
```

## ⚠️ Troubleshooting

### Error: "Firebase credentials not found"
- Check file `.env` có đúng format không
- Đảm bảo server đã restart sau khi thêm credentials
- Check console logs

### Error: "Permission denied"
- Check Firebase Storage Rules
- Đảm bảo service account có quyền write

### Error: "File too large"
- Max file size: 10MB per file
- Resize ảnh nếu cần

### Error: "Invalid file type"
- Chỉ accept: JPEG, PNG, WebP
- Check file extension và MIME type

### Images không public
- Check trong Firebase Console xem file có icon "Public"
- Code đã gọi `file.makePublic()` trong upload.service.ts

## 💡 Tips & Best Practices

### 1. Image Optimization
- Backend tự động resize về max width 1200px
- Quality set ở 85% để balance giữa size và chất lượng
- Convert tất cả về JPEG format

### 2. Naming Convention
- Folder: `exercises/{exercise-name}/`
- File: `{order}-{uuid}.jpg`
- Dễ organize và tránh conflict

### 3. Cost Optimization
- Free tier: 5GB storage, 1GB/day transfer
- Delete unused images khi update exercise
- Use CDN nếu traffic cao

### 4. Security
- Private key KHÔNG được commit vào Git
- Add `.env` vào `.gitignore`
- Rotate credentials định kỳ

## 📚 Resources

- [Firebase Storage Docs](https://firebase.google.com/docs/storage)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Storage Security Rules](https://firebase.google.com/docs/storage/security)

## ✅ Checklist

- [ ] Tạo Firebase project
- [ ] Download service account JSON
- [ ] Enable Firebase Storage
- [ ] Configure security rules
- [ ] Add credentials vào .env
- [ ] Install dependencies
- [ ] Start server và check logs
- [ ] Test upload với Postman/cURL
- [ ] Verify images trong Firebase Console
- [ ] Test public URL của images

---

**Status:** Ready to Use 🚀  
**Support:** Check logs hoặc Firebase Console nếu có lỗi

