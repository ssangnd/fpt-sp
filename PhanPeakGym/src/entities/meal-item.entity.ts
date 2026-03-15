import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { MealPlan } from './meal-plan.entity';
import { DayOfWeekType } from './training-program-item.entity';

export enum MealTypeEnum {
  BREAKFAST = 'breakfast',
  LUNCH = 'lunch',
  DINNER = 'dinner',
  SNACK = 'snack',
  PRE_WORKOUT = 'pre_workout',
  POST_WORKOUT = 'post_workout',
}

@Entity('meal_items')
export class MealItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'meal_plan_id' })
  meal_plan_id: number;

  @Column({
    type: 'enum',
    enum: DayOfWeekType,
    enumName: 'day_of_week_type',
  })
  day_of_week: DayOfWeekType;

  @Column({
    type: 'enum',
    enum: MealTypeEnum,
    enumName: 'meal_type_enum',
  })
  meal_type: MealTypeEnum;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  serving: string;

  @Column({ type: 'time', nullable: true })
  time: string;

  @Column({ type: 'int', nullable: true })
  calories: number;

  @Column({ type: 'float', nullable: true })
  protein: number;

  @Column({ type: 'float', nullable: true })
  carbs: number;

  @Column({ type: 'float', nullable: true })
  fat: number;

  @Column({ type: 'float', nullable: true })
  sodium: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  image: string;

  @Column({ type: 'text', nullable: true })
  note: string;

  // Relations
  @ManyToOne(() => MealPlan, (mealPlan) => mealPlan.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'meal_plan_id' })
  meal_plan: MealPlan;
}

