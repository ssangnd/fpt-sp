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
import { Client } from './client.entity';
import { User } from './user.entity';
import { TrainingProgramSection } from './training-program-section.entity';
import { TrainingProgramTemplate } from './training-program-template.entity';

@Entity('training_programs')
export class TrainingProgram {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'client_id' })
  client_id: number;

  @Column({ name: 'created_by' })
  created_by: number;

  @Column({ name: 'template_id', nullable: true })
  template_id: number;

  @Column({ type: 'int' })
  week: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => Client, (client) => client.training_programs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @ManyToOne(() => User, (user) => user.training_programs, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'created_by' })
  created_by_user: User;

  @ManyToOne(() => TrainingProgramTemplate, (template) => template.programs, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'template_id' })
  template: TrainingProgramTemplate;

  @OneToMany(() => TrainingProgramSection, (section) => section.program, {
    cascade: true,
  })
  sections: TrainingProgramSection[];
}

