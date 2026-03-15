import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { TrainingProgramTemplateSection } from './training-program-template-section.entity';
import { TrainingProgram } from './training-program.entity';

@Entity('training_program_templates')
@Index(['created_by'])
@Index(['is_active'])
export class TrainingProgramTemplate {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'int' })
  week: number;

  @Column({ name: 'created_by' })
  created_by: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.training_program_templates, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'created_by' })
  created_by_user: User;

  @OneToMany(() => TrainingProgramTemplateSection, (section) => section.template, {
    cascade: true,
  })
  sections: TrainingProgramTemplateSection[];

  @OneToMany(() => TrainingProgram, (program) => program.template)
  programs: TrainingProgram[];
}

