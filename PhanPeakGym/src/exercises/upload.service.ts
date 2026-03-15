import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { FirebaseService } from '../config/firebase.config';
import * as sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import { ExerciseImage } from '../entities/exercise.entity';

@Injectable()
export class UploadService {
  // Supported image formats
  private readonly SUPPORTED_FORMATS = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
  ];

  // Max file size: 10MB
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024;

  // Max images per exercise
  private readonly MAX_IMAGES = 10;

  constructor(private firebaseService: FirebaseService) {}

  /**
   * Upload multiple exercise images to Firebase Storage
   */
  async uploadExerciseImages(
    files: Express.Multer.File[],
    exerciseName: string,
    captions?: string[],
  ): Promise<ExerciseImage[]> {
    if (!this.firebaseService.isInitialized()) {
      throw new BadRequestException(
        'Firebase Storage is not configured. Please contact administrator.',
      );
    }

    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    if (files.length > this.MAX_IMAGES) {
      throw new BadRequestException(
        `Maximum ${this.MAX_IMAGES} images allowed`,
      );
    }

    // Validate all files first
    files.forEach((file) => this.validateFile(file));

    try {
      const uploadPromises = files.map(async (file, index) => {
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

      const images = await Promise.all(uploadPromises);
      console.log(`✅ Uploaded ${images.length} images for exercise: ${exerciseName}`);
      return images;
    } catch (error) {
      console.error('❌ Error uploading images:', error);
      throw new InternalServerErrorException(
        'Failed to upload images. Please try again.',
      );
    }
  }

  /**
   * Delete exercise images from Firebase Storage
   */
  async deleteExerciseImages(imageUrls: string[]): Promise<void> {
    if (!this.firebaseService.isInitialized()) {
      console.warn('Firebase Storage not initialized. Skipping image deletion.');
      return;
    }

    if (!imageUrls || imageUrls.length === 0) {
      return;
    }

    const bucket = this.firebaseService.getBucket();

    const deletePromises = imageUrls.map(async (url) => {
      try {
        const filePath = this.extractFilePathFromUrl(url, bucket.name);
        const file = bucket.file(filePath);
        await file.delete();
        console.log(`✅ Deleted image: ${filePath}`);
      } catch (error) {
        console.error(`⚠️  Failed to delete image ${url}:`, error.message);
        // Continue even if deletion fails (file might not exist)
      }
    });

    await Promise.all(deletePromises);
  }

  /**
   * Delete old images and upload new ones
   */
  async replaceExerciseImages(
    oldImageUrls: string[],
    newFiles: Express.Multer.File[],
    exerciseName: string,
    captions?: string[],
  ): Promise<ExerciseImage[]> {
    // Upload new images first
    const newImages = await this.uploadExerciseImages(
      newFiles,
      exerciseName,
      captions,
    );

    // Delete old images (non-blocking)
    if (oldImageUrls && oldImageUrls.length > 0) {
      this.deleteExerciseImages(oldImageUrls).catch((error) => {
        console.error('⚠️  Error deleting old images:', error);
      });
    }

    return newImages;
  }

  /**
   * Validate file before upload
   */
  private validateFile(file: Express.Multer.File): void {
    // Check file size
    if (file.size > this.MAX_FILE_SIZE) {
      throw new BadRequestException(
        `File ${file.originalname} exceeds maximum size of ${this.MAX_FILE_SIZE / 1024 / 1024}MB`,
      );
    }

    // Check file type
    if (!this.SUPPORTED_FORMATS.includes(file.mimetype)) {
      throw new BadRequestException(
        `File ${file.originalname} has unsupported format. Supported formats: JPEG, PNG, WebP`,
      );
    }
  }

  /**
   * Resize image to optimize storage and bandwidth
   */
  private async resizeImage(buffer: Buffer): Promise<Buffer> {
    try {
      return await sharp(buffer)
        .resize(1200, null, {
          withoutEnlargement: true,
          fit: 'inside',
        })
        .jpeg({ quality: 85 })
        .toBuffer();
    } catch (error) {
      console.error('⚠️  Error resizing image, using original:', error);
      return buffer;
    }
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
    const sanitizedName = this.sanitizeFileName(exerciseName);
    const fileName = `exercises/${sanitizedName}/${order}-${uuidv4()}.jpg`;
    const file = bucket.file(fileName);

    // Generate a unique token for public access
    const token = uuidv4();

    await file.save(buffer, {
      metadata: {
        contentType: mimetype,
        metadata: {
          firebaseStorageDownloadTokens: token,
        },
      },
      public: true,
    });

    // Make file publicly accessible
    await file.makePublic();

    // Return public URL
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
    return publicUrl;
  }

  /**
   * Extract file path from Firebase Storage URL
   */
  private extractFilePathFromUrl(url: string, bucketName: string): string {
    const prefix = `https://storage.googleapis.com/${bucketName}/`;
    if (url.startsWith(prefix)) {
      return decodeURIComponent(url.substring(prefix.length));
    }
    throw new Error(`Invalid Firebase Storage URL: ${url}`);
  }

  /**
   * Sanitize filename for Firebase path
   */
  private sanitizeFileName(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }
}

