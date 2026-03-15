import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ExerciseMuscleGroup } from './exercise-muscle-group.entity';
import { MultiLanguageText } from './exercise.entity';

@Entity('muscle_groups')
export class MuscleGroup {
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
  // Note: Using OneToMany with ExerciseMuscleGroup instead of ManyToMany
  // to avoid JoinTable conflicts and to support is_primary flag
  @OneToMany(() => ExerciseMuscleGroup, (emg) => emg.muscle_group)
  exercise_muscle_groups: ExerciseMuscleGroup[];
}

