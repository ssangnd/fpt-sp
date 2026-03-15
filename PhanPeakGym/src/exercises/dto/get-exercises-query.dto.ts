import { IsOptional, IsNumber, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ExerciseDifficultyLevel } from '../../entities/exercise.entity';

export class GetExercisesQueryDto {
  @ApiProperty({
    required: false,
    enum: ['en', 'vi'],
    description: 'Language code (en, vi). If not provided, returns full JSONB object.',
  })
  @IsOptional()
  lang?: 'en' | 'vi';

  @ApiProperty({
    required: false,
    type: Number,
    description: 'Filter by exercise category ID',
  })
  @IsOptional()
  @IsNumber()
  category_id?: number;

  @ApiProperty({
    required: false,
    enum: ExerciseDifficultyLevel,
    description: 'Filter by difficulty level',
  })
  @IsOptional()
  @IsEnum(ExerciseDifficultyLevel)
  difficulty?: ExerciseDifficultyLevel;

  @ApiProperty({
    required: false,
    type: Number,
    description: 'Filter by muscle group ID',
  })
  @IsOptional()
  @IsNumber()
  muscle_group_id?: number;
}

