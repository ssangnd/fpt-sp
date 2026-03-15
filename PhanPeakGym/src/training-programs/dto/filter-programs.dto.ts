import { IsOptional, IsNumber, IsEnum, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export enum ProgramSortBy {
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
  WEEK = 'week',
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class FilterProgramsDto {
  @ApiProperty({
    description: 'Filter by client ID',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  client_id?: number;

  @ApiProperty({
    description: 'Filter by user ID who created the program (PT)',
    required: false,
    example: 2,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  created_by?: number;

  @ApiProperty({
    description: 'Search by user name (client name or PT name, supports Vietnamese without diacritics)',
    required: false,
    example: 'Nguyen',
  })
  @IsOptional()
  @IsString()
  user_name?: string;

  @ApiProperty({
    description: 'Filter by week number',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  week?: number;

  @ApiProperty({
    description: 'Sort by field',
    enum: ProgramSortBy,
    required: false,
    default: ProgramSortBy.CREATED_AT,
    example: ProgramSortBy.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(ProgramSortBy)
  sortBy?: ProgramSortBy;

  @ApiProperty({
    description: 'Sort order',
    enum: SortOrder,
    required: false,
    default: SortOrder.DESC,
    example: SortOrder.DESC,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder;
}

