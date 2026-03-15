import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Client } from './client.entity';
import { Package } from './package.entity';
import { User } from './user.entity';
import { ContractPayment } from './contract-payment.entity';

export enum PaymentStatusType {
  PENDING = 'pending',
  PAID = 'paid',
  PARTIAL = 'partial',
  OVERDUE = 'overdue',
}

export enum PaymentMethodType {
  CASH = 'cash',
  CARD = 'card',
  BANK_TRANSFER = 'bank_transfer',
  OTHER = 'other',
}

export enum PaymentRecordStatusType {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('contracts')
export class Contract {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'client_id' })
  client_id: number;

  @Column({ name: 'package_id' })
  package_id: number;

  @Column({ type: 'date' })
  start_date: Date;

  @Column({ type: 'date' })
  end_date: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total_price: number;

  @Column({
    type: 'enum',
    enum: PaymentStatusType,
    enumName: 'payment_status_type',
    default: PaymentStatusType.PENDING,
  })
  payment_status: PaymentStatusType;

  @Column({
    type: 'enum',
    enum: PaymentMethodType,
    enumName: 'payment_method_type',
    nullable: true,
  })
  payment_method: PaymentMethodType;

  @Column({ name: 'created_by' })
  created_by: number;

  @Column({ type: 'text', nullable: true })
  note: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => Client, (client) => client.contracts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @ManyToOne(() => Package, (pkg) => pkg.contracts, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'package_id' })
  package: Package;

  @ManyToOne(() => User, (user) => user.contracts_created, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'created_by' })
  created_by_user: User;

  @OneToMany(() => ContractPayment, (payment) => payment.contract)
  payments: ContractPayment[];
}

