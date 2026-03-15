import { IsNotEmpty, IsNumber, IsString, IsEnum, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DayOfWeekType } from '../../entities/training-program-item.entity';

export class CreateTemplateSectionDto {
  @ApiProperty({
    description: 'Template ID',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  template_id: number;

  @ApiProperty({
    description: 'Section name (e.g., "ARMS + ABS + CALFS", "Push + Pull")',
    example: 'ARMS + ABS + CALFS',
  })
  @IsNotEmpty()
  @IsString()
  section_name: string;

  @ApiProperty({
    description: 'Day of week',
    enum: DayOfWeekType,
    example: DayOfWeekType.MONDAY,
  })
  @IsNotEmpty()
  @IsEnum(DayOfWeekType)
  day_of_week: DayOfWeekType;

  @ApiProperty({
    description: 'Order of section within the week',
    example: 1,
    required: false,
    default: 0,
  })
  @IsNumber()
  @Min(0)
  section_order?: number;
}

