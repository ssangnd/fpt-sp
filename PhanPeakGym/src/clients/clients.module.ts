import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { ClientsService } from './clients.service';
import { ClientsController } from './clients.controller';
import { UploadAvatarService } from './upload-avatar.service';
import { Client } from '../entities/client.entity';
import { User } from '../entities/user.entity';
import { FirebaseService } from '../config/firebase.config';

@Module({
  imports: [
    TypeOrmModule.forFeature([Client, User]),
    MulterModule.register({
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
  ],
  controllers: [ClientsController],
  providers: [ClientsService, FirebaseService, UploadAvatarService],
  exports: [ClientsService],
})
export class ClientsModule {}

