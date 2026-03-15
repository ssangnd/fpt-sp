import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Exercise } from './exercise.entity';
import { MultiLanguageText } from './exercise.entity';

@Entity('exercise_categories')
export class ExerciseCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

  @Column({ type: 'jsonb' })
  name: MultiLanguageText;

  @Column({ type: 'varchar', length: 100, nullable: true })
  icon: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  // Relations
  @OneToMany(() => Exercise, (exercise) => exercise.category)
  exercises: Exercise[];
}

