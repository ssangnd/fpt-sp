import { IsNumber, IsEmail, IsOptional, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendMealPlanEmailDto {
  @ApiProperty({
    description: 'Meal plan ID',
    example: 1,
  })
  @IsNumber()
  meal_plan_id: number;

  @ApiProperty({
    description: 'Optional: Override client email (for testing)',
    required: false,
    example: 'test@example.com',
  })
  @IsOptional()
  @IsEmail()
  client_email?: string;
}

export class SendBulkMealPlanEmailDto {
  @ApiProperty({
    description: 'Array of meal plan IDs to send',
    type: [Number],
    example: [1, 2, 3],
  })
  @IsArray()
  @IsNumber({}, { each: true })
  meal_plan_ids: number[];
}
