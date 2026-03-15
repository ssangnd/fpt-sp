import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Client } from './client.entity';
import { TrainingProgramItem } from './training-program-item.entity';

@Entity('training_logs')
export class TrainingLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'client_id' })
  client_id: number;

  @Column({ name: 'program_item_id' })
  program_item_id: number;

  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  date: Date;

  @Column({ type: 'boolean', default: false })
  completed: boolean;

  @Column({ type: 'int', nullable: true })
  actual_sets: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  actual_reps: string;

  @Column({ type: 'float', nullable: true })
  weight_used: number;

  @Column({ type: 'text', nullable: true })
  note: string;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => Client, (client) => client.training_logs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @ManyToOne(() => TrainingProgramItem, (item) => item.training_logs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'program_item_id' })
  program_item: TrainingProgramItem;
}

