import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentRecordStatusType } from '../../entities/contract.entity';

export class UpdatePaymentDto {
  @ApiProperty({
    enum: PaymentRecordStatusType,
    required: false,
    description: 'Status of the payment record',
    example: PaymentRecordStatusType.COMPLETED,
  })
  @IsOptional()
  @IsEnum(PaymentRecordStatusType)
  status?: PaymentRecordStatusType;

  @ApiProperty({
    required: false,
    description: 'URL of payment receipt/proof image (will be set automatically if image file is uploaded)',
    example: 'https://firebasestorage.googleapis.com/...',
  })
  @IsOptional()
  @IsString()
  image?: string;
}
