import { IsDate, IsNotEmpty, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRevenueReportDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsDate()
  date: Date;

  @ApiProperty({ required: false, default: 0 })
  @IsNumber()
  @Min(0)
  total_amount?: number;

  @ApiProperty({ required: false, default: 0 })
  @IsNumber()
  @Min(0)
  from_contracts?: number;

  @ApiProperty({ required: false, default: 0 })
  @IsNumber()
  @Min(0)
  from_pt?: number;
}

