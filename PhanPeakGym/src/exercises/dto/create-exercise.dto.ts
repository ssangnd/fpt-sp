import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsObject,
  ValidateNested,
  IsNumber,
  IsEnum,
  IsArray,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import {
  MultiLanguageText,
  ExerciseDifficultyLevel,
  ExerciseImage,
} from '../../entities/exercise.entity';

class MultiLanguageTextDto {
  @ApiProperty({ description: 'English text' })
  @IsNotEmpty()
  @IsString()
  en: string;

  @ApiProperty({ description: 'Vietnamese text' })
  @IsNotEmpty()
  @IsString()
  vi: string;
}

export class ExerciseImageDto {
  @ApiProperty({
    description: 'Image URL (Firebase Storage or any URL)',
    example: 'https://storage.googleapis.com/bucket/exercises/bench-press-1.jpg',
  })
  @IsNotEmpty()
  @IsString()
  url: string;

  @ApiProperty({
    description: 'Display order of the image',
    example: 1,
    type: Number,
  })
  @IsNumber()
  order: number;

  @ApiProperty({
    description: 'Optional caption for the image',
    example: 'Starting position',
    required: false,
  })
  @IsOptional()
  @IsString()
  caption?: string;
}

export class MuscleGroupAssignmentDto {
  @ApiProperty({
    description: 'Muscle group ID',
    example: 1,
    type: Number,
  })
  @IsNumber()
  id: number;

  @ApiProperty({
    description: 'Whether this is a primary muscle group targeted by the exercise',
    example: true,
    required: false,
    default: false,
    type: Boolean,
  })
  @IsOptional()
  is_primary?: boolean;
}

export class CreateExerciseDto {
  @ApiProperty({
    description: 'Exercise name in multiple languages',
    example: { en: 'Bench Press', vi: 'Đẩy ngực' },
    type: MultiLanguageTextDto,
  })
  @IsNotEmpty()
  @IsObject()
  @ValidateNested()
  @Type(() => MultiLanguageTextDto)
  name: MultiLanguageText;

  @ApiProperty({
    description: 'Exercise category ID',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  category_id?: number;

  @ApiProperty({
    description: 'Exercise difficulty level',
    required: false,
    enum: ExerciseDifficultyLevel,
    example: ExerciseDifficultyLevel.INTERMEDIATE,
  })
  @IsOptional()
  @IsEnum(ExerciseDifficultyLevel)
  difficulty?: ExerciseDifficultyLevel;

  @ApiProperty({
    description: 'Array of muscle group IDs',
    required: false,
    example: [1, 2],
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  @ArrayMinSize(0)
  muscle_group_ids?: number[];

  @ApiProperty({
    description: 'Array of muscle group IDs with primary flag',
    required: false,
    example: [{ id: 1, is_primary: true }, { id: 2, is_primary: false }],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MuscleGroupAssignmentDto)
  muscle_groups?: MuscleGroupAssignmentDto[];

  @ApiProperty({
    description: 'Array of exercise images with URL, order, and optional caption',
    required: false,
    type: [ExerciseImageDto],
    example: [
      { url: 'https://storage.googleapis.com/bucket/exercises/squat-1.jpg', order: 1, caption: 'Starting position' },
      { url: 'https://storage.googleapis.com/bucket/exercises/squat-2.jpg', order: 2, caption: 'Bottom position' },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExerciseImageDto)
  images?: ExerciseImage[];

  @ApiProperty({ 
    description: 'Video URL for exercise demonstration',
    required: false,
    example: 'https://youtube.com/watch?v=...'
  })
  @IsOptional()
  @IsString()
  video?: string;

  @ApiProperty({
    description: 'Exercise description in multiple languages',
    required: false,
    example: { en: 'Classic chest exercise', vi: 'Bài tập ngực cổ điển' },
    type: MultiLanguageTextDto,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => MultiLanguageTextDto)
  description?: MultiLanguageText;
}

