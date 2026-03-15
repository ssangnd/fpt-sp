import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrainingLogsService } from './training-logs.service';
import { TrainingLogsController } from './training-logs.controller';
import { TrainingLog } from '../entities/training-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TrainingLog])],
  controllers: [TrainingLogsController],
  providers: [TrainingLogsService],
  exports: [TrainingLogsService],
})
export class TrainingLogsModule {}

