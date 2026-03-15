import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Client } from './client.entity';

@Entity('checkins')
export class Checkin {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'client_id' })
  client_id: number;

  @Column({ type: 'float', nullable: true })
  weight: number;

  @Column({ type: 'float', nullable: true })
  body_fat: number;

  @Column({ type: 'float', nullable: true })
  neck: number;

  @Column({ type: 'float', nullable: true })
  chest: number;

  @Column({ type: 'float', nullable: true })
  waist: number;

  @Column({ type: 'float', nullable: true })
  hip: number;

  @Column({ type: 'float', nullable: true })
  thigh: number;

  @Column({ type: 'jsonb', nullable: true })
  photos: any;

  @Column({ type: 'text', nullable: true })
  note: string;

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => Client, (client) => client.checkins, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'client_id' })
  client: Client;
}

