import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Unique,
  Index,
} from 'typeorm';
import { Exercise } from './exercise.entity';
import { MuscleGroup } from './muscle-group.entity';

@Entity('exercise_muscle_groups')
@Unique(['exercise_id', 'muscle_group_id'])
@Index(['exercise_id'])
@Index(['muscle_group_id'])
@Index(['exercise_id', 'is_primary'], { where: '"is_primary" = true' })
export class ExerciseMuscleGroup {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'exercise_id' })
  exercise_id: number;

  @Column({ name: 'muscle_group_id' })
  muscle_group_id: number;

  @Column({ type: 'boolean', default: false, name: 'is_primary' })
  is_primary: boolean;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  // Relations
  @ManyToOne(() => Exercise, (exercise) => exercise.exercise_muscle_groups, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'exercise_id' })
  exercise: Exercise;

  @ManyToOne(() => MuscleGroup, (muscleGroup) => muscleGroup.exercise_muscle_groups, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'muscle_group_id' })
  muscle_group: MuscleGroup;
}

