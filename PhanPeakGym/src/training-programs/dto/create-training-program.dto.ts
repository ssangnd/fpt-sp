import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTrainingProgramDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  client_id: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  created_by: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  week: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

