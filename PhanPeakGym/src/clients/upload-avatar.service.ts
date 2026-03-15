import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import * as sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import { FirebaseService } from '../config/firebase.config';

@Injectable()
export class UploadAvatarService {
  // Supported image formats
  private readonly SUPPORTED_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

  constructor(private firebaseService: FirebaseService) {}

  /**
   * Upload client avatar to Firebase Storage
   */
  async uploadAvatar(
    file: Express.Multer.File,
    clientId: number,
  ): Promise<string> {
    if (!file) {
      throw new BadRequestException('No image file provided');
    }

    // Validate file size
    if (file.size > this.MAX_FILE_SIZE) {
      throw new BadRequestException(
        `File ${file.originalname} exceeds ${this.MAX_FILE_SIZE / 1024 / 1024}MB limit`,
      );
    }

    // Validate file type
    if (!this.SUPPORTED_FORMATS.includes(file.mimetype)) {
      throw new BadRequestException(
        `File ${file.originalname} has unsupported format. Only JPEG, PNG, and WebP are allowed.`,
      );
    }

    try {
      // Resize and optimize image (avatar should be square, max 800x800)
      const optimizedBuffer = await this.resizeImage(file.buffer);

      // Upload to Firebase Storage
      const imageUrl = await this.uploadToFirebase(
        optimizedBuffer,
        clientId,
        file.mimetype,
      );

      return imageUrl;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `Failed to upload avatar: ${error.message}`,
      );
    }
  }

  /**
   * Resize and optimize image for avatar (square, max 800x800)
   */
  private async resizeImage(buffer: Buffer): Promise<Buffer> {
    return sharp(buffer)
      .resize(800, 800, {
        fit: 'cover',
        position: 'center',
        withoutEnlargement: true,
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
    mimetype: string,
  ): Promise<string> {
    const bucket = this.firebaseService.getBucket();

    // Generate unique filename
    const timestamp = Date.now();
    const uuid = uuidv4().split('-')[0];
    const extension = this.getExtension(mimetype);
    const fileName = `avatar-${clientId}-${timestamp}-${uuid}.${extension}`;
    const filePath = `clients/avatars/${fileName}`;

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
      'image/png': 'jpg', // Converted to JPEG
      'image/webp': 'jpg', // Converted to JPEG
    };
    return map[mimetype] || 'jpg';
  }
}
