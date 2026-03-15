import { IsDate, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentStatusType, PaymentMethodType } from '../../entities/contract.entity';

export class CreateContractDto {
  @ApiProperty({
    description: 'Client ID',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  client_id: number;

  @ApiProperty({
    description: 'Package ID',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  package_id: number;

  @ApiProperty({ 
    description: 'Contract start date (YYYY-MM-DD or ISO format)',
    example: '2024-01-01',
    type: String,
  })
  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  start_date: Date;

  @ApiProperty({ 
    description: 'Contract end date (YYYY-MM-DD or ISO format)',
    example: '2024-03-01',
    type: String,
  })
  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  end_date: Date;

  @ApiProperty({
    description: 'Total price in VND',
    example: 2000000,
  })
  @IsNotEmpty()
  @IsNumber()
  total_price: number;

  @ApiProperty({ 
    description: 'Payment status',
    enum: PaymentStatusType,
    example: 'pending',
    required: false,
    default: 'pending',
  })
  @IsOptional()
  @IsEnum(PaymentStatusType)
  payment_status?: PaymentStatusType;

  @ApiProperty({ 
    description: 'Payment method',
    enum: PaymentMethodType,
    example: 'cash',
    required: false,
  })
  @IsOptional()
  @IsEnum(PaymentMethodType)
  payment_method?: PaymentMethodType;

  @ApiProperty({ 
    description: 'User ID who created this contract (PT/Manager/Admin). Must be valid user ID from users table.',
    example: 1,
    minimum: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  created_by: number;

  @ApiProperty({ 
    description: 'Additional notes',
    example: 'Contract notes',
    required: false,
  })
  @IsOptional()
  @IsString()
  note?: string;
}

