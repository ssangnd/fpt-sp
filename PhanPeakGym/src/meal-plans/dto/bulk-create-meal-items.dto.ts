import { IsNotEmpty, IsNumber, IsOptional, IsString, Min, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { DayOfWeekType } from '../../entities/training-program-item.entity';
import { MealTypeEnum } from '../../entities/meal-item.entity';

export class BulkMealItemDto {
  @ApiProperty({ enum: DayOfWeekType, example: 'monday' })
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

  @ApiProperty({ example: 'Yến mạch + trứng luộc' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ 
    required: false,
    description: 'Serving size/portion (e.g., "100g", "1 quả", "1 chén", "200ml")',
    example: '100g'
  })
  @IsOptional()
  @IsString()
  serving?: string;

  @ApiProperty({ 
    required: false,
    description: 'Time of day (HH:MM format)',
    example: '07:00'
  })
  @IsOptional()
  @IsString()
  time?: string;

  @ApiProperty({ required: false, example: 450 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  calories?: number;

  @ApiProperty({ required: false, example: 25 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  protein?: number;

  @ApiProperty({ required: false, example: 60 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  carbs?: number;

  @ApiProperty({ required: false, example: 10 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  fat?: number;

  @ApiProperty({ 
    required: false,
    description: 'Sodium in milligrams (mg)',
    example: 75
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sodium?: number;

  @ApiProperty({ required: false, example: 'Low sodium breakfast' })
  @IsOptional()
  @IsString()
  note?: string;
}

export class BulkCreateMealItemsDto {
  @ApiProperty({ 
    description: 'Array of meal items to create',
    type: [BulkMealItemDto],
    example: [
      {
        day_of_week: 'monday',
        meal_type: 'breakfast',
        name: 'Yến mạch + trứng',
        time: '07:00',
        calories: 450,
        protein: 25,
        carbs: 60,
        fat: 10,
        sodium: 75
      },
      {
        day_of_week: 'monday',
        meal_type: 'lunch',
        name: 'Cơm + ức gà',
        time: '12:00',
        calories: 600,
        protein: 45,
        carbs: 70,
        fat: 12,
        sodium: 150
      }
    ]
  })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkMealItemDto)
  items: BulkMealItemDto[];
}
