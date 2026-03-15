import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Contract, PaymentMethodType, PaymentRecordStatusType } from './contract.entity';

@Entity('contract_payments')
export class ContractPayment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'contract_id' })
  contract_id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  date: Date;

  @Column({
    type: 'enum',
    enum: PaymentMethodType,
    enumName: 'payment_method_type',
  })
  method: PaymentMethodType;

  @Column({
    type: 'enum',
    enum: PaymentRecordStatusType,
    enumName: 'payment_record_status_type',
    default: 'pending',
  })
  status: PaymentRecordStatusType;

  @Column({ type: 'varchar', length: 500, nullable: true })
  image: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note: string;

  // Relations
  @ManyToOne(() => Contract, (contract) => contract.payments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'contract_id' })
  contract: Contract;
}

