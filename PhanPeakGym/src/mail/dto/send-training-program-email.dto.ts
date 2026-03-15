import { IsNumber, IsEmail, IsOptional, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendTrainingProgramEmailDto {
  @ApiProperty({
    description: 'Training program ID',
    example: 1,
  })
  @IsNumber()
  program_id: number;

  @ApiProperty({
    description: 'Optional: Override client email (for testing)',
    required: false,
    example: 'test@example.com',
  })
  @IsOptional()
  @IsEmail()
  client_email?: string;
}

export class SendBulkTrainingProgramEmailDto {
  @ApiProperty({
    description: 'Array of training program IDs',
    example: [1, 2, 3],
    type: [Number],
  })
  @IsArray()
  @IsNumber({}, { each: true })
  program_ids: number[];
}

