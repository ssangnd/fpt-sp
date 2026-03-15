import { IsEnum, IsNotEmpty, IsDateString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export enum TimeFilterType {
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  YEAR = 'year',
}

export class RevenueQueryDto {
  @ApiProperty({
    enum: TimeFilterType,
    description: 'Time filter type: day, week, month, or year',
    example: 'day',
  })
  @IsNotEmpty()
  @IsEnum(TimeFilterType)
  time_filter: TimeFilterType;

  @ApiProperty({
    description: 'Start date (YYYY-MM-DD)',
    example: '2025-01-01',
  })
  @IsNotEmpty()
  @IsDateString()
  start_date: string;

  @ApiProperty({
    description: 'End date (YYYY-MM-DD)',
    example: '2025-01-31',
  })
  @IsNotEmpty()
  @IsDateString()
  end_date: string;

  @ApiProperty({
    description: 'Number of top customers to return (default: 10, max: 50)',
    required: false,
    example: 10,
    minimum: 1,
    maximum: 50,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(50)
  top_customers_limit?: number;
}
