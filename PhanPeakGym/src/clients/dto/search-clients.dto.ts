import { IsOptional, IsString, IsNumber, IsEnum, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { GenderType } from '../../entities/client.entity';

export enum ClientSortBy {
  CREATED_AT = 'created_at',
  FULL_NAME = 'full_name',
  EMAIL = 'email',
  PHONE = 'phone',
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class SearchClientsDto {
  @ApiProperty({
    description: 'Search by name (partial match)',
    required: false,
    example: 'Nguyen',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Search by email (partial match)',
    required: false,
    example: 'nguyen',
  })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({
    description: 'Search by phone (partial match)',
    required: false,
    example: '090',
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    description: 'Filter by gender',
    enum: GenderType,
    required: false,
    example: GenderType.MALE,
  })
  @IsOptional()
  @IsEnum(GenderType)
  gender?: GenderType;

  @ApiProperty({
    description: 'Filter by assigned personal trainer ID',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  assigned_pt_id?: number;

  @ApiProperty({
    description: 'Page number (for pagination)',
    required: false,
    default: 1,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  page?: number;

  @ApiProperty({
    description: 'Number of items per page (for pagination)',
    required: false,
    default: 10,
    example: 10,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  limit?: number;

  @ApiProperty({
    description: 'Sort by field',
    enum: ClientSortBy,
    required: false,
    default: ClientSortBy.CREATED_AT,
    example: ClientSortBy.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(ClientSortBy)
  sortBy?: ClientSortBy;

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

