import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { TrainingProgramItem } from './training-program-item.entity';
import { ExerciseCategory } from './exercise-category.entity';
import { MuscleGroup } from './muscle-group.entity';
import { ExerciseMuscleGroup } from './exercise-muscle-group.entity';

export interface MultiLanguageText {
  en: string;
  vi: string;
  [key: string]: string; // Support additional languages
}

export interface ExerciseImage {
  url: string;
  order: number;
  caption?: string;
}

export enum ExerciseDifficultyLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

@Entity('exercises')
export class Exercise {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'jsonb' })
  name: MultiLanguageText;

  @Column({ name: 'category_id', nullable: true })
  category_id: number;

  @Column({
    type: 'enum',
    enum: ExerciseDifficultyLevel,
    enumName: 'exercise_difficulty_level',
    nullable: true,
  })
  difficulty: ExerciseDifficultyLevel;

  @Column({ type: 'jsonb', nullable: true })
  images: ExerciseImage[];

  @Column({ type: 'varchar', length: 500, nullable: true })
  video: string;

  @Column({ type: 'jsonb', nullable: true })
  description: MultiLanguageText;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  // Relations
  @ManyToOne(() => ExerciseCategory, (category) => category.exercises, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'category_id' })
  category: ExerciseCategory;

  // Note: Using OneToMany with ExerciseMuscleGroup instead of ManyToMany
  // to support is_primary flag and avoid relation conflicts
  @OneToMany(() => ExerciseMuscleGroup, (emg) => emg.exercise)
  exercise_muscle_groups: ExerciseMuscleGroup[];

  // Virtual property to access muscle groups through exercise_muscle_groups
  // This will be populated in service layer
  muscle_groups?: MuscleGroup[];

  @OneToMany(() => TrainingProgramItem, (item) => item.exercise)
  training_program_items: TrainingProgramItem[];
}

