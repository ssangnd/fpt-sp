import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { TrainingProgramTemplateSection } from './training-program-template-section.entity';
import { Exercise } from './exercise.entity';

@Entity('training_program_template_items')
@Index(['template_section_id'])
@Index(['template_section_id', 'order'])
export class TrainingProgramTemplateItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'template_section_id' })
  template_section_id: number;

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
  @ManyToOne(
    () => TrainingProgramTemplateSection,
    (section) => section.items,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({ name: 'template_section_id' })
  template_section: TrainingProgramTemplateSection;

  @ManyToOne(() => Exercise, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'exercise_id' })
  exercise: Exercise;
}

