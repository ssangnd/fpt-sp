import { IsBoolean, IsDate, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTrainingLogDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  client_id: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  program_item_id: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDate()
  date?: Date;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  actual_sets?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  actual_reps?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  weight_used?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  note?: string;
}

