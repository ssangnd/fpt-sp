import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('revenue_report')
export class RevenueReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date', unique: true })
  date: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  total_amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  from_contracts: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  from_pt: number;

  @CreateDateColumn()
  created_at: Date;
}

