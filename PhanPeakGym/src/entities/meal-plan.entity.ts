import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Client } from './client.entity';
import { User } from './user.entity';
import { MealItem } from './meal-item.entity';

@Entity('meal_plans')
export class MealPlan {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'client_id' })
  client_id: number;

  @Column({ name: 'created_by' })
  created_by: number;

  @Column({ type: 'int' })
  week: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => Client, (client) => client.meal_plans, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @ManyToOne(() => User, (user) => user.meal_plans, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'created_by' })
  created_by_user: User;

  @OneToMany(() => MealItem, (item) => item.meal_plan)
  items: MealItem[];
}

