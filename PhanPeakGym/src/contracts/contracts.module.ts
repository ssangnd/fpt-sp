import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { ContractsService } from './contracts.service';
import { ContractsController } from './contracts.controller';
import { UploadPaymentService } from './upload-payment.service';
import { Contract } from '../entities/contract.entity';
import { ContractPayment } from '../entities/contract-payment.entity';
import { FirebaseService } from '../config/firebase.config';

@Module({
  imports: [
    TypeOrmModule.forFeature([Contract, ContractPayment]),
    MulterModule.register({
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
  ],
  controllers: [ContractsController],
  providers: [ContractsService, FirebaseService, UploadPaymentService],
  exports: [ContractsService],
})
export class ContractsModule {}

