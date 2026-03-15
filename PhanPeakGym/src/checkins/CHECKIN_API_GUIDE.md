# 📸 Checkin API với Upload Ảnh

## ✅ Tổng Quan

API Checkin đã được cập nhật để hỗ trợ upload ảnh với các yêu cầu:
- **Bắt buộc**: Cân nặng (weight)
- **Bắt buộc**: Tối thiểu 2 ảnh (tối đa 10 ảnh)
- **Tùy chọn**: Các chỉ số khác (body_fat, neck, chest, waist, hip, thigh, note)

---

## 🚀 API Endpoint

### POST /checkins

Tạo checkin mới với upload ảnh

**Content-Type:** `multipart/form-data`

**Required Fields:**
- `images[]` - Tối thiểu 2 ảnh, tối đa 10 ảnh (mỗi ảnh max 10MB)
- `client_id` - ID của client
- `weight` - Cân nặng (kg)

**Optional Fields:**
- `body_fat` - Phần trăm mỡ cơ thể (0-100)
- `neck` - Vòng cổ (cm)
- `chest` - Vòng ngực (cm)
- `waist` - Vòng eo (cm)
- `hip` - Vòng hông (cm)
- `thigh` - Vòng đùi (cm)
- `note` - Ghi chú

---

## 📋 Example Usage

### cURL Example

```bash
curl -X POST http://localhost:3000/checkins \
  -F "images=@photo1.jpg" \
  -F "images=@photo2.jpg" \
  -F "client_id=1" \
  -F "weight=75.5" \
  -F "body_fat=18.5" \
  -F "chest=100" \
  -F "waist=82" \
  -F "note=Tuần thứ 4 tập luyện"
```

### JavaScript/Fetch Example

```javascript
const formData = new FormData();

// Add photos (at least 2 required)
formData.append('images', photo1File);
formData.append('images', photo2File);

// Required fields
formData.append('client_id', '1');
formData.append('weight', '75.5');

// Optional fields
formData.append('body_fat', '18.5');
formData.append('chest', '100');
formData.append('waist', '82');
formData.append('note', 'Tuần thứ 4 tập luyện');

const response = await fetch('http://localhost:3000/checkins', {
  method: 'POST',
  body: formData,
});

const result = await response.json();
console.log(result);
```

### React Example

```tsx
function CheckinForm() {
  const [photos, setPhotos] = useState<File[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (photos.length < 2) {
      alert('Please select at least 2 photos');
      return;
    }

    const formData = new FormData();
    
    // Add photos
    photos.forEach(photo => {
      formData.append('images', photo);
    });

    // Add required fields
    formData.append('client_id', '1');
    formData.append('weight', '75.5');

    // Add optional fields
    formData.append('body_fat', '18.5');
    formData.append('chest', '100');
    formData.append('waist', '82');

    const response = await fetch('/api/checkins', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    console.log('Checkin created:', result);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          if (files.length < 2) {
            alert('Please select at least 2 photos');
            return;
          }
          setPhotos(files);
        }}
      />
      <button type="submit">Submit Checkin</button>
    </form>
  );
}
```

---

## 📸 Response Format

```json
{
  "id": 1,
  "client_id": 1,
  "weight": 75.5,
  "body_fat": 18.5,
  "neck": null,
  "chest": 100,
  "waist": 82,
  "hip": null,
  "thigh": null,
  "photos": [
    {
      "url": "https://storage.googleapis.com/your-bucket/checkins/client-1/1-1234567890-abc123.jpg",
      "order": 1
    },
    {
      "url": "https://storage.googleapis.com/your-bucket/checkins/client-1/2-1234567890-def456.jpg",
      "order": 2
    }
  ],
  "note": "Tuần thứ 4 tập luyện",
  "created_at": "2026-01-10T10:30:00.000Z"
}
```

---

## ✨ Features

### Image Processing
- ✅ Auto-resize ảnh về max 1200px width
- ✅ JPEG compression 85% quality
- ✅ Upload lên Firebase Storage
- ✅ Public URLs sẵn sàng sử dụng

### Validation
- ✅ Tối thiểu 2 ảnh bắt buộc
- ✅ Tối đa 10 ảnh
- ✅ Max 10MB mỗi ảnh
- ✅ Chỉ chấp nhận JPEG, PNG, WebP
- ✅ Cân nặng bắt buộc (weight > 0)

### File Organization
```
Firebase Storage:
└── checkins/
    ├── client-1/
    │   ├── 1-1234567890-abc123.jpg
    │   └── 2-1234567890-def456.jpg
    └── client-2/
        ├── 1-9876543210-xyz789.jpg
        └── 2-9876543210-uvw456.jpg
```

---

## ⚠️ Error Handling

### Common Errors

**No photos provided:**
```json
{
  "statusCode": 400,
  "message": "At least 2 photos are required for checkin"
}
```

**Less than 2 photos:**
```json
{
  "statusCode": 400,
  "message": "At least 2 photos are required for checkin"
}
```

**File too large:**
```json
{
  "statusCode": 400,
  "message": "File photo.jpg exceeds 10MB limit"
}
```

**Invalid file type:**
```json
{
  "statusCode": 400,
  "message": "File document.pdf has unsupported format. Only JPEG, PNG, and WebP are allowed."
}
```

**Missing weight:**
```json
{
  "statusCode": 400,
  "message": "weight should not be empty"
}
```

---

## 🔧 Testing

### Test với Postman

1. Create new request: `POST http://localhost:3000/checkins`
2. Chọn tab "Body" → chọn "form-data"
3. Thêm các fields:
   - Key: `images`, Type: File → chọn ảnh 1
   - Key: `images`, Type: File → chọn ảnh 2 (hoặc nhiều hơn)
   - Key: `client_id`, Type: Text → nhập `1`
   - Key: `weight`, Type: Text → nhập `75.5`
   - (Optional) Thêm các fields khác như `body_fat`, `chest`, etc.
4. Click "Send"

---

## 📦 Technical Implementation

### Files Updated/Created

1. **`upload-checkin.service.ts`** (New)
   - Service để upload ảnh lên Firebase Storage
   - Image processing với Sharp
   - Validation file size và type

2. **`checkins.controller.ts`** (Updated)
   - Added `@UseInterceptors(FilesInterceptor('images', 10))`
   - Handle multipart/form-data
   - Validate minimum 2 photos

3. **`create-checkin.dto.ts`** (Updated)
   - `weight` changed from optional to required
   - Added `photos` array type definition

4. **`checkins.module.ts`** (Updated)
   - Added MulterModule
   - Added FirebaseService
   - Added UploadCheckinService

---

## 🎯 Next Steps

### Potential Enhancements

1. **Add photo captions**
   - Cho phép người dùng thêm caption cho từng ảnh

2. **Photo comparison**
   - So sánh ảnh giữa các lần checkin

3. **Photo cropping**
   - Cho phép crop ảnh trước khi upload

4. **Progress photos gallery**
   - Xem timeline ảnh progress của client

5. **Delete old photos**
   - Tự động xóa ảnh cũ khi update checkin

---

## 💡 Tips

1. **Frontend:** Nên validate số lượng ảnh ở frontend trước khi submit để UX tốt hơn
2. **Performance:** Resize ảnh ở frontend trước khi upload để giảm thời gian upload
3. **Storage:** Firebase free tier có 5GB storage và 1GB/day transfer - đủ cho development
4. **Security:** Nên thêm authentication để chỉ trainer/client mới upload được

---

## 📞 Support

Nếu có vấn đề, check:
1. Firebase credentials trong `.env` file
2. Firebase Storage bucket đã được tạo
3. Permissions của bucket (public read)
4. Server logs để xem chi tiết lỗi
