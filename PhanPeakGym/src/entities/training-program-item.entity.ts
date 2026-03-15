import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { TrainingProgramSection } from './training-program-section.entity';
import { Exercise } from './exercise.entity';
import { TrainingLog } from './training-log.entity';

export enum DayOfWeekType {
  MONDAY = 'monday',
  TUESDAY = 'tuesday',
  WEDNESDAY = 'wednesday',
  THURSDAY = 'thursday',
  FRIDAY = 'friday',
  SATURDAY = 'saturday',
  SUNDAY = 'sunday',
}

@Entity('training_program_items')
@Index(['section_id'])
@Index(['section_id', 'order'])
export class TrainingProgramItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'section_id' })
  section_id: number;

  @Column({ name: 'exercise_id' })
  exercise_id: number;

  @Column({ type: 'int' })
  order: number;

  @Column({ type: 'int' })
  sets: number;

  @Column({ type: 'varchar', length: 50 })
  reps: string;

  @Column({ type: 'int', nullable: true })
  rpe: number; // Rate of Perceived Exertion (1-10)

  @Column({ type: 'int', nullable: true })
  rir: number; // Reps In Reserve

  @Column({ type: 'varchar', length: 20, nullable: true })
  tempo: string; // e.g., "2.0.1.0"

  @Column({ type: 'text', nullable: true })
  note: string;

  @Column({ type: 'int', default: 60 })
  rest_seconds: number;

  // Relations
  @ManyToOne(() => TrainingProgramSection, (section) => section.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'section_id' })
  section: TrainingProgramSection;

  @ManyToOne(() => Exercise, (exercise) => exercise.training_program_items, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'exercise_id' })
  exercise: Exercise;

  @OneToMany(() => TrainingLog, (log) => log.program_item)
  training_logs: TrainingLog[];
}

