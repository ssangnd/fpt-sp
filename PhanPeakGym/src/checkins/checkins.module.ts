import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { CheckinsService } from './checkins.service';
import { CheckinsController } from './checkins.controller';
import { Checkin } from '../entities/checkin.entity';
import { FirebaseService } from '../config/firebase.config';
import { UploadCheckinService } from './upload-checkin.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Checkin]),
    MulterModule.register({
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
  ],
  controllers: [CheckinsController],
  providers: [CheckinsService, FirebaseService, UploadCheckinService],
  exports: [CheckinsService],
})
export class CheckinsModule {}

