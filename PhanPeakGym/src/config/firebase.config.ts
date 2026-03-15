import * as admin from 'firebase-admin';
import { Injectable, OnModuleInit } from '@nestjs/common';
import type { Bucket } from '@google-cloud/storage';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private storage: admin.storage.Storage;
  private bucket: Bucket;

  onModuleInit() {
    this.initializeFirebase();
  }

  private initializeFirebase() {
    try {
      // Check if Firebase is already initialized
      if (admin.apps.length === 0) {
        const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(
          /\\n/g,
          '\n',
        );

        if (
          !process.env.FIREBASE_PROJECT_ID ||
          !process.env.FIREBASE_CLIENT_EMAIL ||
          !privateKey ||
          !process.env.FIREBASE_STORAGE_BUCKET
        ) {
          console.warn(
            '⚠️  Firebase credentials not found in environment variables. File upload features will be disabled.',
          );
          return;
        }

        admin.initializeApp({
          credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: privateKey,
          }),
          storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        });

        console.log('✅ Firebase Admin initialized successfully');
      }

      this.storage = admin.storage();
      this.bucket = this.storage.bucket();
    } catch (error) {
      console.error('❌ Error initializing Firebase:', error.message);
      throw error;
    }
  }

  getBucket(): Bucket {
    if (!this.bucket) {
      throw new Error(
        'Firebase Storage bucket not initialized. Please check your environment variables.',
      );
    }
    return this.bucket;
  }

  getStorage(): admin.storage.Storage {
    if (!this.storage) {
      throw new Error(
        'Firebase Storage not initialized. Please check your environment variables.',
      );
    }
    return this.storage;
  }

  isInitialized(): boolean {
    return !!this.bucket && !!this.storage;
  }
}

