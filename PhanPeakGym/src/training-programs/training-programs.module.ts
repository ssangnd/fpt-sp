import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrainingProgramsService } from './training-programs.service';
import { TrainingProgramsController } from './training-programs.controller';
import { TrainingProgram } from '../entities/training-program.entity';
import { TrainingProgramSection } from '../entities/training-program-section.entity';
import { TrainingProgramItem } from '../entities/training-program-item.entity';
import { TrainingProgramTemplate } from '../entities/training-program-template.entity';
import { TrainingProgramTemplateSection } from '../entities/training-program-template-section.entity';
import { TrainingProgramTemplateItem } from '../entities/training-program-template-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TrainingProgram,
      TrainingProgramSection,
      TrainingProgramItem,
      TrainingProgramTemplate,
      TrainingProgramTemplateSection,
      TrainingProgramTemplateItem,
    ]),
  ],
  controllers: [TrainingProgramsController],
  providers: [TrainingProgramsService],
  exports: [TrainingProgramsService],
})
export class TrainingProgramsModule {}

