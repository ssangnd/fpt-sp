import { IsNotEmpty, IsOptional, IsString, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { MultiLanguageText } from '../../entities/exercise.entity';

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

export class CreateMuscleGroupDto {
  @ApiProperty({
    description: 'Unique code identifier for the muscle group (e.g., chest, back, legs)',
    example: 'chest',
  })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({
    description: 'Muscle group name in multiple languages',
    example: { en: 'Chest', vi: 'Ngực' },
    type: MultiLanguageTextDto,
  })
  @IsNotEmpty()
  @IsObject()
  @ValidateNested()
  @Type(() => MultiLanguageTextDto)
  name: MultiLanguageText;

  @ApiProperty({
    description: 'Icon identifier (optional)',
    required: false,
    example: 'chest-icon',
  })
  @IsOptional()
  @IsString()
  icon?: string;
}

