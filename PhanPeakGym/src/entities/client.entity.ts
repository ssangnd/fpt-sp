import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Contract } from './contract.entity';
import { TrainingProgram } from './training-program.entity';
import { TrainingLog } from './training-log.entity';
import { MealPlan } from './meal-plan.entity';
import { Checkin } from './checkin.entity';

export enum GenderType {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

@Entity('clients')
export class Client {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  full_name: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  @Column({
    type: 'enum',
    enum: GenderType,
    enumName: 'gender_type',
    nullable: true,
  })
  gender: GenderType;

  @Column({ type: 'date', nullable: true })
  birth_date: Date;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatar: string;

  @Column({ type: 'float', nullable: true })
  height: number;

  @Column({ type: 'float', nullable: true })
  weight: number;

  @Column({ type: 'float', nullable: true })
  body_fat: number;

  @Column({ name: 'assigned_pt_id', nullable: true })
  assigned_pt_id: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.clients, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigned_pt_id' })
  assigned_pt: User;

  @OneToMany(() => Contract, (contract) => contract.client)
  contracts: Contract[];

  @OneToMany(() => TrainingProgram, (program) => program.client)
  training_programs: TrainingProgram[];

  @OneToMany(() => TrainingLog, (log) => log.client)
  training_logs: TrainingLog[];

  @OneToMany(() => MealPlan, (mealPlan) => mealPlan.client)
  meal_plans: MealPlan[];

  @OneToMany(() => Checkin, (checkin) => checkin.client)
  checkins: Checkin[];
}

