import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethodType, PaymentRecordStatusType } from '../../entities/contract.entity';

export class CreatePaymentDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  contract_id: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @ApiProperty({ enum: PaymentMethodType })
  @IsNotEmpty()
  @IsEnum(PaymentMethodType)
  method: PaymentMethodType;

  @ApiProperty({
    enum: PaymentRecordStatusType,
    required: false,
    default: PaymentRecordStatusType.PENDING,
    description: 'Status of the payment record',
    example: PaymentRecordStatusType.PENDING,
  })
  @IsOptional()
  @IsEnum(PaymentRecordStatusType)
  status?: PaymentRecordStatusType;

  @ApiProperty({
    required: false,
    description: 'URL of payment receipt/proof image',
    example: 'https://firebasestorage.googleapis.com/...',
  })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  note?: string;
}

