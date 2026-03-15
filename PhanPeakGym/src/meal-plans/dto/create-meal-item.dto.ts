import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DayOfWeekType } from '../../entities/training-program-item.entity';
import { MealTypeEnum } from '../../entities/meal-item.entity';

export class CreateMealItemDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  meal_plan_id: number;

  @ApiProperty({ enum: DayOfWeekType })
  @IsNotEmpty()
  @IsEnum(DayOfWeekType)
  day_of_week: DayOfWeekType;

  @ApiProperty({ 
    enum: MealTypeEnum,
    description: 'Meal type: breakfast, lunch, dinner, snack, pre_workout, post_workout',
    example: 'breakfast'
  })
  @IsNotEmpty()
  @IsEnum(MealTypeEnum)
  meal_type: MealTypeEnum;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ 
    required: false,
    description: 'Serving size/portion (e.g., "100g", "1 quả", "1 chén", "200ml", "1 lát")',
    example: '100g'
  })
  @IsOptional()
  @IsString()
  serving?: string;

  @ApiProperty({ 
    required: false,
    description: 'Time of day for the meal (HH:MM format)',
    example: '07:30'
  })
  @IsOptional()
  @IsString()
  time?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  calories?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  protein?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  carbs?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  fat?: number;

  @ApiProperty({ 
    required: false,
    description: 'Sodium content in milligrams (mg). Recommended: 1500-2300mg/day',
    example: 150
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sodium?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  note?: string;
}

