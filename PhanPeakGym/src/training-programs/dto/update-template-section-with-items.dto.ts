import { IsOptional, IsNumber, IsString, IsEnum, IsArray, ValidateNested, Min, Max } from 'class-validator';
import { Type, Exclude } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { DayOfWeekType } from '../../entities/training-program-item.entity';

class UpdateTemplateItemDto {
  @ApiProperty({ description: 'Item ID (required if updating existing item)', required: false })
  @IsOptional()
  @IsNumber()
  id?: number;

  @ApiProperty({ description: 'Exercise ID', example: 1, required: false })
  @IsOptional()
  @IsNumber()
  exercise_id?: number;

  @ApiProperty({ description: 'Order of exercise within the section', example: 1, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  order?: number;

  @ApiProperty({ description: 'Number of sets', example: 3, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  sets?: number;

  @ApiProperty({ description: 'Repetitions', example: '10-12', required: false })
  @IsOptional()
  @IsString()
  reps?: string;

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

  @ApiProperty({ description: 'Rest time in seconds', example: 60, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rest_seconds?: number;
}

export class UpdateTemplateSectionWithItemsDto {
  @ApiProperty({ description: 'Template ID (ignored when updating, section already belongs to a template)', required: false, readOnly: true })
  @IsOptional()
  @IsNumber()
  template_id?: number; // Allowed but ignored in service

  @ApiProperty({ description: 'Section name', example: 'ARMS + ABS + CALFS', required: false })
  @IsOptional()
  @IsString()
  section_name?: string;

  @ApiProperty({ description: 'Day of week', enum: DayOfWeekType, required: false })
  @IsOptional()
  @IsEnum(DayOfWeekType)
  day_of_week?: DayOfWeekType;

  @ApiProperty({ description: 'Order of section within the week', example: 1, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  section_order?: number;

  @ApiProperty({ description: 'List of exercises to update/add/delete', type: [UpdateTemplateItemDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateTemplateItemDto)
  items?: UpdateTemplateItemDto[];
}

