import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CloneTemplateDto {
  @ApiProperty({
    description: 'Template ID to clone',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  template_id: number;

  @ApiProperty({
    description: 'Client ID to assign the program to',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  client_id: number;

  @ApiProperty({
    description: 'User ID who creates the program',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  created_by: number;

  @ApiProperty({
    description: 'Week number',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  week?: number;

  @ApiProperty({
    description: 'Program description (optional, will use template description if not provided)',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
}

