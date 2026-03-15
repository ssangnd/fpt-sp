import { IsNotEmpty, IsNumber, IsOptional, IsString, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTemplateDto {
  @ApiProperty({
    description: 'Template name (e.g., "Week 1 - Beginner Program")',
    example: 'Week 1 - Beginner Program',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Template description',
    required: false,
    example: 'A comprehensive beginner training program for week 1',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Week number',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  week: number;

  @ApiProperty({
    description: 'User ID who creates the template',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  created_by: number;

  @ApiProperty({
    description: 'Whether the template is active',
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

