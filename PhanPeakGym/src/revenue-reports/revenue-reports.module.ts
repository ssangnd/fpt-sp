import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RevenueReportsService } from './revenue-reports.service';
import { RevenueReportsController } from './revenue-reports.controller';
import { RevenueReport } from '../entities/revenue-report.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RevenueReport])],
  controllers: [RevenueReportsController],
  providers: [RevenueReportsService],
  exports: [RevenueReportsService],
})
export class RevenueReportsModule {}

