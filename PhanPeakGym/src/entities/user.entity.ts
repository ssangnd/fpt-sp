import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Client } from './client.entity';
import { Contract } from './contract.entity';
import { TrainingProgram } from './training-program.entity';
import { TrainingProgramTemplate } from './training-program-template.entity';
import { MealPlan } from './meal-plan.entity';

export enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  PT = 'pt',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  full_name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    enumName: 'user_role',
    default: UserRole.PT,
  })
  role: UserRole;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatar: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @OneToMany(() => Client, (client) => client.assigned_pt)
  clients: Client[];

  @OneToMany(() => Contract, (contract) => contract.created_by_user)
  contracts_created: Contract[];

  @OneToMany(() => TrainingProgram, (program) => program.created_by_user)
  training_programs: TrainingProgram[];

  @OneToMany(() => TrainingProgramTemplate, (template) => template.created_by_user)
  training_program_templates: TrainingProgramTemplate[];

  @OneToMany(() => MealPlan, (mealPlan) => mealPlan.created_by_user)
  meal_plans: MealPlan[];
}

