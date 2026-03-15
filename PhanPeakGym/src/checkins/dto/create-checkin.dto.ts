import { IsNotEmpty, IsNumber, IsOptional, IsString, Min, Max, IsArray, ArrayMinSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateCheckinDto {
  @ApiProperty()
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  client_id: number;

  @ApiProperty({ description: 'Weight in kg (required)' })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  weight: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  body_fat?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  neck?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  chest?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  waist?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  hip?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  thigh?: number;

  @ApiProperty({ 
    required: false,
    description: 'Array of photo objects with url and order. Will be populated from uploaded files.',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        url: { type: 'string' },
        order: { type: 'number' }
      }
    }
  })
  @IsOptional()
  @IsArray()
  photos?: any[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  note?: string;
}

