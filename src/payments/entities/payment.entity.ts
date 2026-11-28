import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToOne,
  CreateDateColumn,
} from 'typeorm';
import { MonthlyBill } from '../../monthly-bills/entities/monthly-bill.entity';
import { User } from '../../users/entities/user.entity';
import { Receipt } from '../../receipts/entities/receipt.entity';

export enum PaymentMethod {
  CASH = 'Cash',
  GCASH = 'GCash',
  BANK_TRANSFER = 'Bank Transfer',
}

export enum PaymentStatus {
  COMPLETED = 'Completed',
  VOIDED = 'Voided',
}

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn({ name: 'payment_id' })
  paymentId: number;

  @Column({ name: 'bill_id' })
  billId: number;

  @ManyToOne(() => MonthlyBill, (bill) => bill.payments, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'bill_id' })
  bill: MonthlyBill;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @CreateDateColumn({ name: 'payment_date' })
  paymentDate: Date;

  @Column({ name: 'payment_method', type: 'enum', enum: PaymentMethod })
  paymentMethod: PaymentMethod;

  @Column({ name: 'reference_number', type: 'varchar', length: 100, nullable: true })
  referenceNumber: string | null;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.COMPLETED })
  status: PaymentStatus;

  @Column({ name: 'recorded_by' })
  recordedBy: number;

  @ManyToOne(() => User, (user) => user.recordedPayments, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'recorded_by' })
  recordedByUser: User;

  @OneToOne(() => Receipt, (receipt) => receipt.payment)
  receipt: Receipt;
}
