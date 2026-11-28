import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Payment } from '../../payments/entities/payment.entity';

export enum ReceiptStatus {
  ACTIVE = 'Active',
  VOIDED = 'Voided',
}

@Entity('receipts')
export class Receipt {
  @PrimaryGeneratedColumn({ name: 'receipt_id' })
  receiptId: number;

  @Column({ name: 'payment_id', unique: true })
  paymentId: number;

  @OneToOne(() => Payment, (payment) => payment.receipt, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'payment_id' })
  payment: Payment;

  @Column({ name: 'receipt_number', type: 'varchar', length: 30, unique: true })
  receiptNumber: string;

  @CreateDateColumn({ name: 'issued_at' })
  issuedAt: Date;

  @Column({ type: 'enum', enum: ReceiptStatus, default: ReceiptStatus.ACTIVE })
  status: ReceiptStatus;
}
