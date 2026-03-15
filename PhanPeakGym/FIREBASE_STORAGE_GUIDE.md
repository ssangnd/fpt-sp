# 🔥 Firebase Storage Integration Guide

## 📋 Hướng Dẫn Upload Ảnh Exercise Lên Firebase

### Setup Firebase

#### 1. Install Dependencies
```bash
npm install firebase-admin
# or for frontend
npm install firebase
```

#### 2. Initialize Firebase Admin (Backend - NestJS)

**`src/config/firebase.config.ts`**
```typescript
import * as admin from 'firebase-admin';
import { Injectable } from '@nestjs/common';

@Injectable()
export class FirebaseService {
  private storage: admin.storage.Storage;

  constructor() {
    // Initialize Firebase Admin
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      });
    }
    this.storage = admin.storage();
  }

  getBucket() {
    return this.storage.bucket();
  }
}
```

**`.env`**
```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
```

---

## 🎯 Backend Implementation (NestJS)

### Upload Service

**`src/exercises/upload.service.ts`**
```typescript
import { Injectable, BadRequestException } from '@nestjs/common';
import { FirebaseService } from '../config/firebase.service';
import * as sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

interface UploadedImage {
  url: string;
  order: number;
  caption?: string;
}

@Injectable()
export class UploadService {
  constructor(private firebaseService: FirebaseService) {}

  /**
   * Upload multiple exercise images
   */
  async uploadExerciseImages(
    files: Express.Multer.File[],
    exerciseName: string,
    captions?: string[],
  ): Promise<UploadedImage[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    // Limit to 10 images
    if (files.length > 10) {
      throw new BadRequestException('Maximum 10 images allowed');
    }

    const uploadPromises = files.map(async (file, index) => {
      // Validate file type
      if (!file.mimetype.startsWith('image/')) {
        throw new BadRequestException(`File ${file.originalname} is not an image`);
      }

      // Resize image
      const resizedBuffer = await this.resizeImage(file.buffer);

      // Upload to Firebase
      const url = await this.uploadToFirebase(
        resizedBuffer,
        exerciseName,
        index + 1,
        file.mimetype,
      );

      return {
        url,
        order: index + 1,
        caption: captions?.[index],
      };
    });

    return await Promise.all(uploadPromises);
  }

  /**
   * Resize image to max 1200px width
   */
  private async resizeImage(buffer: Buffer): Promise<Buffer> {
    return await sharp(buffer)
      .resize(1200, null, {
        withoutEnlargement: true,
        fit: 'inside',
      })
      .jpeg({ quality: 85 })
      .toBuffer();
  }

  /**
   * Upload buffer to Firebase Storage
   */
  private async uploadToFirebase(
    buffer: Buffer,
    exerciseName: string,
    order: number,
    mimetype: string,
  ): Promise<string> {
    const bucket = this.firebaseService.getBucket();
    const fileName = `exercises/${this.sanitizeFileName(exerciseName)}/${order}-${uuidv4()}.jpg`;
    const file = bucket.file(fileName);

    await file.save(buffer, {
      metadata: {
        contentType: mimetype,
        metadata: {
          firebaseStorageDownloadTokens: uuidv4(),
        },
      },
    });

    // Make file public
    await file.makePublic();

    // Return public URL
    return `https://storage.googleapis.com/${bucket.name}/${fileName}`;
  }

  /**
   * Delete exercise images from Firebase
   */
  async deleteExerciseImages(imageUrls: string[]): Promise<void> {
    const bucket = this.firebaseService.getBucket();

    const deletePromises = imageUrls.map(async (url) => {
      try {
        // Extract file path from URL
        const filePath = this.extractFilePathFromUrl(url, bucket.name);
        const file = bucket.file(filePath);
        await file.delete();
      } catch (error) {
        console.error(`Failed to delete image ${url}:`, error);
        // Continue even if deletion fails
      }
    });

    await Promise.all(deletePromises);
  }

  /**
   * Extract file path from Firebase Storage URL
   */
  private extractFilePathFromUrl(url: string, bucketName: string): string {
    const prefix = `https://storage.googleapis.com/${bucketName}/`;
    if (url.startsWith(prefix)) {
      return decodeURIComponent(url.substring(prefix.length));
    }
    throw new Error('Invalid Firebase Storage URL');
  }

  /**
   * Sanitize filename for Firebase path
   */
  private sanitizeFileName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }
}
```

### Controller with File Upload

**`src/exercises/exercises.controller.ts`** (thêm vào)
```typescript
import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFiles,
  Body,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiBody } from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { ExercisesService } from './exercises.service';

@Controller('exercises')
export class ExercisesController {
  constructor(
    private exercisesService: ExercisesService,
    private uploadService: UploadService,
  ) {}

  /**
   * Upload exercise images and create exercise
   */
  @Post('upload')
  @UseInterceptors(FilesInterceptor('images', 10)) // Max 10 files
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        images: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
        name_en: { type: 'string' },
        name_vi: { type: 'string' },
        category_id: { type: 'number' },
        difficulty: { type: 'string' },
        captions: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    },
  })
  async uploadAndCreate(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: any,
  ) {
    // Upload images to Firebase
    const images = await this.uploadService.uploadExerciseImages(
      files,
      body.name_en || 'exercise',
      body.captions ? JSON.parse(body.captions) : undefined,
    );

    // Create exercise with uploaded image URLs
    return await this.exercisesService.create({
      name: {
        en: body.name_en,
        vi: body.name_vi,
      },
      category_id: parseInt(body.category_id),
      difficulty: body.difficulty,
      images,
      muscle_group_ids: body.muscle_group_ids
        ? JSON.parse(body.muscle_group_ids)
        : undefined,
    });
  }

  /**
   * Update exercise images
   */
  @Post(':id/images')
  @UseInterceptors(FilesInterceptor('images', 10))
  @ApiConsumes('multipart/form-data')
  async updateImages(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body('replace') replace: boolean = true,
  ) {
    const exercise = await this.exercisesService.findOne(+id);

    // Upload new images
    const newImages = await this.uploadService.uploadExerciseImages(
      files,
      exercise.name.en,
    );

    if (replace) {
      // Delete old images
      if (exercise.images?.length > 0) {
        await this.uploadService.deleteExerciseImages(
          exercise.images.map((img) => img.url),
        );
      }
      // Replace with new images
      return await this.exercisesService.update(+id, { images: newImages });
    } else {
      // Append new images
      const allImages = [...(exercise.images || []), ...newImages].map(
        (img, index) => ({
          ...img,
          order: index + 1,
        }),
      );
      return await this.exercisesService.update(+id, { images: allImages });
    }
  }
}
```

### Module Setup

**`src/exercises/exercises.module.ts`**
```typescript
import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ExercisesController } from './exercises.controller';
import { ExercisesService } from './exercises.service';
import { UploadService } from './upload.service';
import { FirebaseService } from '../config/firebase.service';

@Module({
  imports: [
    MulterModule.register({
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max
      },
    }),
  ],
  controllers: [ExercisesController],
  providers: [ExercisesService, UploadService, FirebaseService],
})
export class ExercisesModule {}
```

---

## 🎨 Frontend Implementation (React/TypeScript)

### Upload Component

**`components/ExerciseImageUpload.tsx`**
```typescript
import React, { useState } from 'react';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

interface ExerciseImage {
  url: string;
  order: number;
  caption?: string;
}

export const ExerciseImageUpload: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [captions, setCaptions] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
      setCaptions(new Array(e.target.files.length).fill(''));
    }
  };

  const uploadToBackend = async () => {
    setUploading(true);
    const formData = new FormData();
    
    files.forEach((file) => {
      formData.append('images', file);
    });
    
    formData.append('name_en', 'Bench Press');
    formData.append('name_vi', 'Đẩy ngực');
    formData.append('category_id', '1');
    formData.append('difficulty', 'intermediate');
    formData.append('captions', JSON.stringify(captions));

    try {
      const response = await fetch('/api/exercises/upload', {
        method: 'POST',
        body: formData,
      });
      
      const result = await response.json();
      console.log('Exercise created:', result);
      alert('Upload successful!');
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed!');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl mb-4">Upload Exercise Images</h2>
      
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileChange}
        className="mb-4"
      />

      {files.length > 0 && (
        <div className="space-y-4">
          {files.map((file, index) => (
            <div key={index} className="flex items-center gap-4">
              <img
                src={URL.createObjectURL(file)}
                alt={`Preview ${index + 1}`}
                className="w-32 h-32 object-cover rounded"
              />
              <input
                type="text"
                placeholder={`Caption for image ${index + 1}`}
                value={captions[index]}
                onChange={(e) => {
                  const newCaptions = [...captions];
                  newCaptions[index] = e.target.value;
                  setCaptions(newCaptions);
                }}
                className="flex-1 px-3 py-2 border rounded"
              />
            </div>
          ))}

          <button
            onClick={uploadToBackend}
            disabled={uploading}
            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400"
          >
            {uploading ? 'Uploading...' : 'Upload & Create Exercise'}
          </button>
        </div>
      )}
    </div>
  );
};
```

### Display Images

**`components/ExerciseImageGallery.tsx`**
```typescript
import React from 'react';

interface ExerciseImage {
  url: string;
  order: number;
  caption?: string;
}

interface Props {
  images: ExerciseImage[];
}

export const ExerciseImageGallery: React.FC<Props> = ({ images }) => {
  if (!images || images.length === 0) {
    return <div className="text-gray-500">No images available</div>;
  }

  // Sort by order
  const sortedImages = [...images].sort((a, b) => a.order - b.order);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {sortedImages.map((img) => (
        <div key={img.order} className="relative group">
          <img
            src={img.url}
            alt={img.caption || `Image ${img.order}`}
            className="w-full h-48 object-cover rounded-lg"
            loading="lazy"
          />
          {img.caption && (
            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 rounded-b-lg">
              {img.caption}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
```

---

## 📱 Frontend Direct Upload (Alternative)

Nếu muốn upload trực tiếp từ frontend (không qua backend):

```typescript
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { initializeApp } from 'firebase/app';

// Initialize Firebase (frontend)
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-app.firebaseapp.com",
  storageBucket: "your-app.appspot.com",
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

// Upload function
async function uploadExerciseImages(files: File[], exerciseName: string) {
  const uploadPromises = files.map(async (file, index) => {
    const fileName = `exercises/${exerciseName}/${index + 1}-${Date.now()}.jpg`;
    const storageRef = ref(storage, fileName);
    
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    
    return {
      url,
      order: index + 1,
    };
  });
  
  return await Promise.all(uploadPromises);
}

// Usage
const images = await uploadExerciseImages(selectedFiles, 'bench-press');
await createExercise({ name, category_id, images });
```

---

## 🔒 Security Rules (Firebase Console)

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /exercises/{exerciseName}/{imageId} {
      // Allow public read
      allow read: if true;
      
      // Only authenticated users can write
      allow write: if request.auth != null;
      
      // Limit file size to 5MB
      allow write: if request.resource.size < 5 * 1024 * 1024;
      
      // Only allow images
      allow write: if request.resource.contentType.matches('image/.*');
    }
  }
}
```

---

## ✅ Testing

### Test Upload với cURL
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

### Test với Postman
1. Method: POST
2. URL: `http://localhost:3000/exercises/upload`
3. Body: form-data
   - images: [file] (multiple)
   - name_en: "Bench Press"
   - name_vi: "Đẩy ngực"
   - category_id: 1
   - captions: ["Start", "End"]

---

## 💡 Tips & Best Practices

1. **Resize images** trước khi upload để tiết kiệm storage
2. **Use UUID** trong filename để tránh trùng lặp
3. **Lazy load images** trên frontend
4. **Cache Firebase URLs** - chúng không đổi
5. **Delete old images** khi update để tiết kiệm storage
6. **Limit file size** (5MB recommended)
7. **Validate file types** - chỉ accept images
8. **Use thumbnails** cho danh sách, full size cho detail page

---

✅ **Ready to integrate Firebase Storage!**

