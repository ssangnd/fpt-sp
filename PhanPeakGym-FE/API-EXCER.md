# 🔀 Two-Flow Approach: Metadata & Images Separation

## ✅ Recommended UI Design

Tách UI thành **2 luồng độc lập**:

1. **📝 Luồng 1: Cập Nhật Thông Tin Thường** (Metadata)
2. **🖼️ Luồng 2: Quản Lý Ảnh** (Images)

---

## 📝 Luồng 1: Update Thông Tin Thường

### API Endpoint
```
PATCH /exercises/:id
Content-Type: application/json
```

### Fields Update
- ✅ `name` (en, vi)
- ✅ `category_id`
- ✅ `difficulty`
- ✅ `description` (en, vi)
- ✅ `video` URL
- ✅ `muscle_group_ids`

### ⚠️ Không động đến ảnh!
- ❌ Không có field `images` trong request
- ✅ Ảnh giữ nguyên 100%

---

### Frontend Example (React)

#### Component: EditExerciseForm.tsx

```tsx
import { useState } from 'react';

interface Exercise {
  id: number;
  name: { en: string; vi: string };
  category_id: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description?: { en: string; vi: string };
  video?: string;
  muscle_group_ids?: number[];
}

function EditExerciseForm({ exercise }: { exercise: Exercise }) {
  const [formData, setFormData] = useState({
    name_en: exercise.name.en,
    name_vi: exercise.name.vi,
    category_id: exercise.category_id,
    difficulty: exercise.difficulty,
    description_en: exercise.description?.en || '',
    description_vi: exercise.description?.vi || '',
    video: exercise.video || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(`/api/exercises/${exercise.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: {
            en: formData.name_en,
            vi: formData.name_vi,
          },
          category_id: formData.category_id,
          difficulty: formData.difficulty,
          description: {
            en: formData.description_en,
            vi: formData.description_vi,
          },
          video: formData.video || undefined,
          // ⚠️ NO images field - images stay unchanged
        }),
      });

      if (!response.ok) throw new Error('Update failed');

      const result = await response.json();
      console.log('✅ Updated:', result);
      alert('Exercise updated successfully!');
    } catch (error) {
      console.error('❌ Update failed:', error);
      alert('Failed to update exercise');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-2xl font-bold">📝 Edit Exercise Info</h2>

      {/* English Name */}
      <div>
        <label className="block font-medium mb-1">Name (English)</label>
        <input
          type="text"
          value={formData.name_en}
          onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
          className="w-full px-3 py-2 border rounded"
          required
        />
      </div>

      {/* Vietnamese Name */}
      <div>
        <label className="block font-medium mb-1">Name (Vietnamese)</label>
        <input
          type="text"
          value={formData.name_vi}
          onChange={(e) => setFormData({ ...formData, name_vi: e.target.value })}
          className="w-full px-3 py-2 border rounded"
          required
        />
      </div>

      {/* Category */}
      <div>
        <label className="block font-medium mb-1">Category</label>
        <select
          value={formData.category_id}
          onChange={(e) => setFormData({ ...formData, category_id: parseInt(e.target.value) })}
          className="w-full px-3 py-2 border rounded"
        >
          <option value={1}>Strength</option>
          <option value={2}>Core</option>
          <option value={3}>Cardio</option>
        </select>
      </div>

      {/* Difficulty */}
      <div>
        <label className="block font-medium mb-1">Difficulty</label>
        <select
          value={formData.difficulty}
          onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
          className="w-full px-3 py-2 border rounded"
        >
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      {/* Description English */}
      <div>
        <label className="block font-medium mb-1">Description (English)</label>
        <textarea
          value={formData.description_en}
          onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
          className="w-full px-3 py-2 border rounded"
          rows={3}
        />
      </div>

      {/* Description Vietnamese */}
      <div>
        <label className="block font-medium mb-1">Description (Vietnamese)</label>
        <textarea
          value={formData.description_vi}
          onChange={(e) => setFormData({ ...formData, description_vi: e.target.value })}
          className="w-full px-3 py-2 border rounded"
          rows={3}
        />
      </div>

      {/* Video URL */}
      <div>
        <label className="block font-medium mb-1">Video URL</label>
        <input
          type="url"
          value={formData.video}
          onChange={(e) => setFormData({ ...formData, video: e.target.value })}
          className="w-full px-3 py-2 border rounded"
          placeholder="https://youtube.com/watch?v=..."
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={saving}
        className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
      >
        {saving ? 'Saving...' : '💾 Save Changes'}
      </button>
    </form>
  );
}

export default EditExerciseForm;
```

---

## 🖼️ Luồng 2: Quản Lý Ảnh

### API Endpoints

| Action | Method | Endpoint |
|--------|--------|----------|
| Xem ảnh | - | From exercise object |
| Thêm ảnh | POST | `/exercises/:id/images/add` |
| Xóa 1 ảnh | DELETE | `/exercises/:id/images/:url` |
| Xóa tất cả | DELETE | `/exercises/:id/images` |
| Reorder | PATCH | `/exercises/:id/images/reorder` |

### ⚠️ Không động đến metadata!
- ✅ Chỉ thao tác với ảnh
- ✅ Name, category, etc. giữ nguyên

---

### Frontend Example (React)

#### Component: ImageGalleryManager.tsx

```tsx
import { useState } from 'react';

interface ExerciseImage {
  url: string;
  order: number;
  caption?: string;
}

interface Props {
  exerciseId: number;
  initialImages: ExerciseImage[];
}

function ImageGalleryManager({ exerciseId, initialImages }: Props) {
  const [images, setImages] = useState<ExerciseImage[]>(initialImages || []);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  // 1. Add Images (Append)
  const handleAddImages = async (files: FileList) => {
    if (files.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    Array.from(files).forEach(file => formData.append('imageFiles', file));

    try {
      const response = await fetch(`/api/exercises/${exerciseId}/images/add`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      const result = await response.json();
      setImages(result.images);
      alert('✅ Images added successfully!');
    } catch (error) {
      console.error('❌ Upload failed:', error);
      alert('Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  // 2. Delete Specific Image
  const handleDeleteImage = async (imageUrl: string) => {
    if (!confirm('Delete this image?')) return;

    setDeleting(imageUrl);
    const encoded = encodeURIComponent(imageUrl);

    try {
      const response = await fetch(`/api/exercises/${exerciseId}/images/${encoded}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Delete failed');

      const result = await response.json();
      setImages(result.images || []);
      alert('✅ Image deleted');
    } catch (error) {
      console.error('❌ Delete failed:', error);
      alert('Failed to delete image');
    } finally {
      setDeleting(null);
    }
  };

  // 3. Delete All Images
  const handleDeleteAll = async () => {
    if (!confirm('Delete ALL images? This cannot be undone!')) return;

    try {
      const response = await fetch(`/api/exercises/${exerciseId}/images`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Delete failed');

      setImages([]);
      alert('✅ All images deleted');
    } catch (error) {
      console.error('❌ Delete failed:', error);
      alert('Failed to delete images');
    }
  };

  // 4. Reorder Images (Drag & Drop)
  const handleReorder = async (newOrder: ExerciseImage[]) => {
    const imageOrders = newOrder.map((img, index) => ({
      url: img.url,
      order: index + 1,
      caption: img.caption,
    }));

    try {
      const response = await fetch(`/api/exercises/${exerciseId}/images/reorder`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageOrders }),
      });

      if (!response.ok) throw new Error('Reorder failed');

      const result = await response.json();
      setImages(result.images);
      alert('✅ Images reordered');
    } catch (error) {
      console.error('❌ Reorder failed:', error);
      alert('Failed to reorder images');
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">🖼️ Manage Images</h2>

      {/* Image Gallery */}
      <div className="grid grid-cols-3 gap-4">
        {images.map((img) => (
          <div key={img.url} className="relative group">
            {/* Image */}
            <img
              src={img.url}
              alt={img.caption || `Image ${img.order}`}
              className="w-full h-48 object-cover rounded-lg"
            />

            {/* Order Badge */}
            <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded">
              #{img.order}
            </div>

            {/* Delete Button */}
            <button
              onClick={() => handleDeleteImage(img.url)}
              disabled={deleting === img.url}
              className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded hover:bg-red-600 disabled:bg-gray-400"
            >
              {deleting === img.url ? '⏳' : '🗑️'}
            </button>

            {/* Caption */}
            {img.caption && (
              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 rounded-b-lg text-sm">
                {img.caption}
              </div>
            )}
          </div>
        ))}

        {images.length === 0 && (
          <div className="col-span-3 text-center text-gray-500 py-8">
            No images yet. Add some below!
          </div>
        )}
      </div>

      {/* Add Images */}
      <div>
        <label className="block font-medium mb-2">Add New Images</label>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => e.target.files && handleAddImages(e.target.files)}
          disabled={uploading}
          className="w-full px-3 py-2 border rounded"
        />
        {uploading && <p className="text-sm text-gray-600 mt-1">⏳ Uploading...</p>}
      </div>

      {/* Delete All Button */}
      {images.length > 0 && (
        <button
          onClick={handleDeleteAll}
          className="w-full bg-red-500 text-white py-2 rounded hover:bg-red-600"
        >
          🗑️ Delete All Images
        </button>
      )}

      {/* Info */}
      <div className="bg-blue-50 p-4 rounded">
        <p className="text-sm text-blue-800">
          ℹ️ <strong>Tips:</strong>
          <br />• Images are stored on Firebase Storage
          <br />• You can add up to 10 images
          <br />• Supported formats: JPEG, PNG, WebP
          <br />• Max file size: 10MB per image
        </p>
      </div>
    </div>
  );
}

export default ImageGalleryManager;
```

---

## 🎨 Combined Parent Component

### EditExercisePage.tsx

```tsx
import { useState, useEffect } from 'react';
import EditExerciseForm from './EditExerciseForm';
import ImageGalleryManager from './ImageGalleryManager';

interface Exercise {
  id: number;
  name: { en: string; vi: string };
  category_id: number;
  difficulty: string;
  description?: { en: string; vi: string };
  video?: string;
  images?: Array<{ url: string; order: number; caption?: string }>;
}

function EditExercisePage({ exerciseId }: { exerciseId: number }) {
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'images'>('info');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExercise();
  }, [exerciseId]);

  const fetchExercise = async () => {
    try {
      const response = await fetch(`/api/exercises/${exerciseId}`);
      const data = await response.json();
      setExercise(data);
    } catch (error) {
      console.error('Failed to fetch exercise:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!exercise) return <div>Exercise not found</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Edit Exercise</h1>

      {/* Tabs */}
      <div className="flex border-b mb-6">
        <button
          onClick={() => setActiveTab('info')}
          className={`px-6 py-3 font-medium ${
            activeTab === 'info'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          📝 Exercise Info
        </button>
        <button
          onClick={() => setActiveTab('images')}
          className={`px-6 py-3 font-medium ${
            activeTab === 'images'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          🖼️ Images ({exercise.images?.length || 0})
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow p-6">
        {activeTab === 'info' ? (
          <EditExerciseForm exercise={exercise} />
        ) : (
          <ImageGalleryManager
            exerciseId={exercise.id}
            initialImages={exercise.images || []}
          />
        )}
      </div>
    </div>
  );
}

export default EditExercisePage;
```

---

## 📊 Two-Flow Architecture

```
Edit Exercise Page
│
├─ Tab 1: 📝 Exercise Info
│  │
│  ├─ Name (EN/VI)
│  ├─ Category
│  ├─ Difficulty
│  ├─ Description
│  ├─ Video URL
│  └─ Muscle Groups
│  
│  └─ API: PATCH /exercises/:id
│     └─ Body: JSON (NO images field)
│
└─ Tab 2: 🖼️ Images
   │
   ├─ Display Images
   ├─ Add Images (Upload)
   ├─ Delete Image
   ├─ Delete All
   └─ Reorder (Optional)
   
   └─ APIs:
      ├─ POST /exercises/:id/images/add
      ├─ DELETE /exercises/:id/images/:url
      ├─ DELETE /exercises/:id/images
      └─ PATCH /exercises/:id/images/reorder
```

---

## ✅ Advantages of This Approach

### 1. Clean Separation
- ✅ Metadata updates không ảnh hưởng images
- ✅ Image operations không ảnh hưởng metadata
- ✅ Clear UI, user-friendly

### 2. Performance
- ✅ Chỉ update phần cần thiết
- ✅ Không upload lại ảnh không cần thiết
- ✅ Faster response time

### 3. User Experience
- ✅ 2 tabs rõ ràng, dễ sử dụng
- ✅ Independent operations
- ✅ Less confusion

### 4. Maintainability
- ✅ Code dễ maintain
- ✅ Logic tách biệt rõ ràng
- ✅ Easy to test

---

## 🧪 Testing Checklist

### Tab 1: Exercise Info
- [ ] Update name only
- [ ] Update category only
- [ ] Update all fields
- [ ] Verify images unchanged after update

### Tab 2: Images
- [ ] Add 1 image
- [ ] Add multiple images
- [ ] Delete 1 image
- [ ] Delete all images
- [ ] Reorder images
- [ ] Verify metadata unchanged after operations

---

## 📝 API Quick Reference

### Luồng 1: Update Info
```bash
PATCH /exercises/:id
Content-Type: application/json

{
  "name": {"en": "...", "vi": "..."},
  "category_id": 1,
  "difficulty": "intermediate"
  # NO images field
}
```

### Luồng 2: Manage Images
```bash
# Add
POST /exercises/:id/images/add
Content-Type: multipart/form-data
imageFiles: [files]

# Delete one
DELETE /exercises/:id/images/:encoded_url

# Delete all
DELETE /exercises/:id/images

# Reorder
PATCH /exercises/:id/images/reorder
{"imageOrders": [...]}
```

---

## 💡 Best Practices

### 1. Separate State Management
```tsx
// Separate states for metadata and images
const [exerciseInfo, setExerciseInfo] = useState({});
const [exerciseImages, setExerciseImages] = useState([]);
```

### 2. Independent Error Handling
```tsx
// Each tab has its own error state
const [infoError, setInfoError] = useState(null);
const [imagesError, setImagesError] = useState(null);
```

### 3. Loading States
```tsx
// Separate loading for each operation
const [savingInfo, setSavingInfo] = useState(false);
const [uploadingImages, setUploadingImages] = useState(false);
```

### 4. Confirmation Dialogs
```tsx
// Confirm before destructive actions
if (!confirm('Delete this image?')) return;
```

---

## 🎯 Summary

| Aspect | Luồng 1: Info | Luồng 2: Images |
|--------|---------------|-----------------|
| **API** | `PATCH /exercises/:id` | `POST/DELETE/PATCH /exercises/:id/images/*` |
| **Content-Type** | `application/json` | `multipart/form-data` or `application/json` |
| **Updates** | Metadata only | Images only |
| **Impact** | Images unchanged | Metadata unchanged |
| **UI** | Form fields | Image gallery |

---

## ✅ Conclusion

**2-Flow Approach is RECOMMENDED:**

- ✅ Clean separation of concerns
- ✅ Better UX (2 tabs rõ ràng)
- ✅ Efficient (chỉ update cần thiết)
- ✅ Safe (không vô tình xóa data)
- ✅ Scalable (dễ thêm features)

**Perfect for your use case!** 🎉

