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

export class CreateCategoryDto {
  @ApiProperty({
    description: 'Unique code identifier for the category (e.g., strength, core, cardio)',
    example: 'strength',
  })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({
    description: 'Category name in multiple languages',
    example: { en: 'Strength', vi: 'Sức mạnh' },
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
    example: 'dumbbell',
  })
  @IsOptional()
  @IsString()
  icon?: string;
}

