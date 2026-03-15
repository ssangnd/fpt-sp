import { IsNotEmpty, IsNumber, IsString, IsEnum, IsArray, ValidateNested, Min, Max, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { DayOfWeekType } from '../../entities/training-program-item.entity';

class CreateTemplateItemDto {
  @ApiProperty({ description: 'Exercise ID', example: 1 })
  @IsNotEmpty()
  @IsNumber()
  exercise_id: number;

  @ApiProperty({ description: 'Order of exercise within the section', example: 1 })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  order: number;

  @ApiProperty({ description: 'Number of sets', example: 3 })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  sets: number;

  @ApiProperty({ description: 'Repetitions', example: '10-12' })
  @IsNotEmpty()
  @IsString()
  reps: string;

  @ApiProperty({ description: 'Rate of Perceived Exertion (1-10)', example: 9, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  rpe?: number;

  @ApiProperty({ description: 'Reps In Reserve', example: 1, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rir?: number;

  @ApiProperty({ description: 'Exercise tempo', example: '2.0.1.0', required: false })
  @IsOptional()
  @IsString()
  tempo?: string;

  @ApiProperty({ description: 'Additional notes', example: 'Single arm', required: false })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiProperty({ description: 'Rest time in seconds', example: 60, required: false, default: 60 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rest_seconds?: number;
}

export class CreateTemplateSectionWithItemsDto {
  @ApiProperty({ description: 'Template ID', example: 1 })
  @IsNotEmpty()
  @IsNumber()
  template_id: number;

  @ApiProperty({ description: 'Section name', example: 'ARMS + ABS + CALFS' })
  @IsNotEmpty()
  @IsString()
  section_name: string;

  @ApiProperty({ description: 'Day of week', enum: DayOfWeekType, example: DayOfWeekType.MONDAY })
  @IsNotEmpty()
  @IsEnum(DayOfWeekType)
  day_of_week: DayOfWeekType;

  @ApiProperty({ description: 'Order of section within the week', example: 1, required: false, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  section_order?: number;

  @ApiProperty({ description: 'List of exercises in this section', type: [CreateTemplateItemDto] })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTemplateItemDto)
  items: CreateTemplateItemDto[];
}

