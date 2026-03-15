import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import * as sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import { FirebaseService } from '../config/firebase.config';

@Injectable()
export class UploadPaymentService {
  // Supported image formats
  private readonly SUPPORTED_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

  constructor(private firebaseService: FirebaseService) {}

  /**
   * Upload payment receipt/proof image to Firebase Storage
   */
  async uploadPaymentImage(
    file: Express.Multer.File,
    contractId: number,
    paymentId: number,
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
      // Resize and optimize image
      const optimizedBuffer = await this.resizeImage(file.buffer);

      // Upload to Firebase Storage
      const imageUrl = await this.uploadToFirebase(
        optimizedBuffer,
        contractId,
        paymentId,
        file.mimetype,
      );

      return imageUrl;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `Failed to upload payment image: ${error.message}`,
      );
    }
  }

  /**
   * Resize and optimize image
   */
  private async resizeImage(buffer: Buffer): Promise<Buffer> {
    return sharp(buffer)
      .resize(1920, 1920, {
        fit: 'inside',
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
    contractId: number,
    paymentId: number,
    mimetype: string,
  ): Promise<string> {
    const bucket = this.firebaseService.getBucket();

    // Generate unique filename
    const timestamp = Date.now();
    const uuid = uuidv4().split('-')[0];
    const extension = this.getExtension(mimetype);
    const fileName = `payment-${paymentId}-${timestamp}-${uuid}.${extension}`;
    const filePath = `payments/contract-${contractId}/${fileName}`;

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
