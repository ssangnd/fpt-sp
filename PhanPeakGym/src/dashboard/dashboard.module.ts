import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { Client } from '../entities/client.entity';
import { Contract } from '../entities/contract.entity';
import { ContractPayment } from '../entities/contract-payment.entity';
import { Checkin } from '../entities/checkin.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Client, Contract, ContractPayment, Checkin]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
