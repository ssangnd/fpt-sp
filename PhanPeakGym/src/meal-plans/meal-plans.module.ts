import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MealPlansService } from './meal-plans.service';
import { MealPlansController } from './meal-plans.controller';
import { MealPlan } from '../entities/meal-plan.entity';
import { MealItem } from '../entities/meal-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MealPlan, MealItem])],
  controllers: [MealPlansController],
  providers: [MealPlansService],
  exports: [MealPlansService],
})
export class MealPlansModule {}

