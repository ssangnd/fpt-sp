import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { TrainingProgram } from './training-program.entity';
import { TrainingProgramItem } from './training-program-item.entity';
import { DayOfWeekType } from './training-program-item.entity';

@Entity('training_program_sections')
@Index(['program_id'])
@Index(['day_of_week'])
export class TrainingProgramSection {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'program_id' })
  program_id: number;

  @Column({ type: 'varchar', length: 200 })
  section_name: string;

  @Column({
    type: 'enum',
    enum: DayOfWeekType,
    enumName: 'day_of_week_type',
  })
  day_of_week: DayOfWeekType;

  @Column({ type: 'int', default: 0 })
  section_order: number;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  // Relations
  @ManyToOne(() => TrainingProgram, (program) => program.sections, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'program_id' })
  program: TrainingProgram;

  @OneToMany(() => TrainingProgramItem, (item) => item.section, {
    cascade: true,
  })
  items: TrainingProgramItem[];
}

