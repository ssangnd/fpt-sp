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
import { TrainingProgramTemplate } from './training-program-template.entity';
import { TrainingProgramTemplateItem } from './training-program-template-item.entity';
import { DayOfWeekType } from './training-program-item.entity';

@Entity('training_program_template_sections')
@Index(['template_id'])
@Index(['day_of_week'])
export class TrainingProgramTemplateSection {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'template_id' })
  template_id: number;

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
  @ManyToOne(() => TrainingProgramTemplate, (template) => template.sections, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'template_id' })
  template: TrainingProgramTemplate;

  @OneToMany(() => TrainingProgramTemplateItem, (item) => item.template_section, {
    cascade: true,
  })
  items: TrainingProgramTemplateItem[];
}

