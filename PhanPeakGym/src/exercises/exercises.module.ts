import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { ExercisesService } from './exercises.service';
import { ExercisesController } from './exercises.controller';
import { UploadService } from './upload.service';
import { FirebaseService } from '../config/firebase.config';
import { Exercise } from '../entities/exercise.entity';
import { ExerciseCategory } from '../entities/exercise-category.entity';
import { MuscleGroup } from '../entities/muscle-group.entity';
import { ExerciseMuscleGroup } from '../entities/exercise-muscle-group.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Exercise,
      ExerciseCategory,
      MuscleGroup,
      ExerciseMuscleGroup,
    ]),
    MulterModule.register({
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB max file size
        files: 10, // Max 10 files
      },
    }),
  ],
  controllers: [ExercisesController],
  providers: [ExercisesService, UploadService, FirebaseService],
  exports: [ExercisesService],
})
export class ExercisesModule {}

