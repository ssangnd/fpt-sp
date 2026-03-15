import { IsNotEmpty, IsNumber, IsOptional, IsString, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTemplateItemDto {
  @ApiProperty({
    description: 'Template section ID',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  template_section_id: number;

  @ApiProperty({
    description: 'Exercise ID',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  exercise_id: number;

  @ApiProperty({
    description: 'Order of exercise within the section',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  order: number;

  @ApiProperty({
    description: 'Number of sets',
    example: 3,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  sets: number;

  @ApiProperty({
    description: 'Repetitions (can be range like "10-12" or single number)',
    example: '10-12',
  })
  @IsNotEmpty()
  @IsString()
  reps: string;

  @ApiProperty({
    description: 'Rate of Perceived Exertion (1-10)',
    example: 9,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  rpe?: number;

  @ApiProperty({
    description: 'Reps In Reserve',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rir?: number;

  @ApiProperty({
    description: 'Exercise tempo (e.g., "2.0.1.0" for eccentric.isometric.concentric.rest)',
    example: '2.0.1.0',
    required: false,
  })
  @IsOptional()
  @IsString()
  tempo?: string;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Single arm',
    required: false,
  })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiProperty({
    description: 'Rest time in seconds',
    example: 60,
    required: false,
    default: 60,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rest_seconds?: number;
}

