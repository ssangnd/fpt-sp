import { IsNotEmpty, IsNumber, IsOptional, IsString, Min, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { DayOfWeekType } from '../../entities/training-program-item.entity';
import { MealTypeEnum } from '../../entities/meal-item.entity';

export class BulkUpdateMealItemDto {
  @ApiProperty({ description: 'ID of the meal item to update', example: 1 })
  @IsNotEmpty()
  @IsNumber()
  id: number;

  @ApiProperty({ enum: DayOfWeekType, required: false, example: 'monday' })
  @IsOptional()
  @IsEnum(DayOfWeekType)
  day_of_week?: DayOfWeekType;

  @ApiProperty({ 
    enum: MealTypeEnum,
    required: false,
    description: 'Meal type: breakfast, lunch, dinner, snack, pre_workout, post_workout',
    example: 'breakfast'
  })
  @IsOptional()
  @IsEnum(MealTypeEnum)
  meal_type?: MealTypeEnum;

  @ApiProperty({ required: false, example: 'Yến mạch + trứng luộc' })
  @IsOptional()
  @IsString()
  name?: string;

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

export class BulkUpdateMealItemsDto {
  @ApiProperty({ 
    description: 'Array of meal items to update. Each item must have an id.',
    type: [BulkUpdateMealItemDto],
    example: [
      {
        id: 1,
        name: 'Yến mạch + trứng (updated)',
        serving: '60g yến mạch + 2 quả trứng',
        calories: 500
      },
      {
        id: 2,
        time: '08:00',
        calories: 650
      }
    ]
  })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkUpdateMealItemDto)
  items: BulkUpdateMealItemDto[];
}
