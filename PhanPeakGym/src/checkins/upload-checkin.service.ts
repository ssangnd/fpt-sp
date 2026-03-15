import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import * as sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import { FirebaseService } from '../config/firebase.config';

export interface CheckinPhoto {
  url: string;
  order: number;
}

@Injectable()
export class UploadCheckinService {
  // Supported image formats
  private readonly SUPPORTED_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  private readonly MIN_IMAGES = 2;
  private readonly MAX_IMAGES = 10;

  constructor(private firebaseService: FirebaseService) {}

  /**
   * Upload multiple checkin photos to Firebase Storage
   */
  async uploadCheckinPhotos(
    files: Express.Multer.File[],
    clientId: number,
  ): Promise<CheckinPhoto[]> {
    if (!this.firebaseService.isInitialized()) {
      throw new BadRequestException(
        'Firebase Storage is not configured. Please contact administrator.',
      );
    }

    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    if (files.length < this.MIN_IMAGES) {
      throw new BadRequestException(
        `At least ${this.MIN_IMAGES} photos are required for checkin`,
      );
    }

    if (files.length > this.MAX_IMAGES) {
      throw new BadRequestException(
        `Maximum ${this.MAX_IMAGES} photos allowed`,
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
          clientId,
          index + 1,
          file.mimetype,
        );

        return {
          url,
          order: index + 1,
        };
      });

      const photos = await Promise.all(uploadPromises);
      console.log(`✅ Uploaded ${photos.length} photos for checkin (client: ${clientId})`);
      return photos;
    } catch (error) {
      console.error('❌ Error uploading checkin photos:', error);
      throw new InternalServerErrorException(
        'Failed to upload photos. Please try again.',
      );
    }
  }

  /**
   * Delete checkin photos from Firebase Storage
   */
  async deleteCheckinPhotos(photoUrls: string[]): Promise<void> {
    if (!photoUrls || photoUrls.length === 0) {
      return;
    }

    try {
      const bucket = this.firebaseService.getBucket();
      const deletePromises = photoUrls.map(async (url) => {
        try {
          // Extract file path from URL
          const filePath = this.extractFilePathFromUrl(url);
          const file = bucket.file(filePath);
          await file.delete();
          console.log(`✅ Deleted: ${filePath}`);
        } catch (error) {
          console.warn(`⚠️  Failed to delete ${url}:`, error.message);
        }
      });

      await Promise.all(deletePromises);
      console.log(`✅ Deleted ${photoUrls.length} checkin photos`);
    } catch (error) {
      console.error('❌ Error deleting photos:', error);
      // Don't throw error for delete operations
    }
  }

  /**
   * Validate uploaded file
   */
  private validateFile(file: Express.Multer.File): void {
    // Check file size
    if (file.size > this.MAX_FILE_SIZE) {
      throw new BadRequestException(
        `File ${file.originalname} exceeds ${this.MAX_FILE_SIZE / 1024 / 1024}MB limit`,
      );
    }

    // Check file type
    if (!this.SUPPORTED_FORMATS.includes(file.mimetype)) {
      throw new BadRequestException(
        `File ${file.originalname} has unsupported format. Only JPEG, PNG, and WebP are allowed.`,
      );
    }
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
    clientId: number,
    order: number,
    mimetype: string,
  ): Promise<string> {
    const bucket = this.firebaseService.getBucket();
    
    // Generate unique filename
    const timestamp = Date.now();
    const uuid = uuidv4().split('-')[0];
    const extension = this.getExtension(mimetype);
    const fileName = `${order}-${timestamp}-${uuid}.${extension}`;
    const filePath = `checkins/client-${clientId}/${fileName}`;

    const file = bucket.file(filePath);

    // Upload file
    await file.save(buffer, {
      metadata: {
        contentType: 'image/jpeg', // Always JPEG after sharp processing
      },
      public: true,
    });

    // Make file public
    await file.makePublic();

    // Return public URL
    return `https://storage.googleapis.com/${bucket.name}/${filePath}`;
  }

  /**
   * Get file extension from mimetype
   */
  private getExtension(mimetype: string): string {
    const map = {
      'image/jpeg': 'jpg',
      'image/png': 'jpg', // Converted to JPEG by sharp
      'image/webp': 'jpg', // Converted to JPEG by sharp
    };
    return map[mimetype] || 'jpg';
  }

  /**
   * Extract Firebase file path from public URL
   */
  private extractFilePathFromUrl(url: string): string {
    try {
      const urlParts = url.split('/');
      const bucketIndex = urlParts.findIndex((part) => part.includes('storage.googleapis.com'));
      if (bucketIndex !== -1) {
        // Everything after bucket name is the file path
        return urlParts.slice(bucketIndex + 2).join('/');
      }
      throw new Error('Invalid Firebase Storage URL');
    } catch (error) {
      throw new Error(`Failed to extract file path from URL: ${url}`);
    }
  }
}
