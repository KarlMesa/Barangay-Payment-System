import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Resident } from '../../residents/entities/resident.entity';
import { Payment } from '../../payments/entities/payment.entity';

export enum BillStatus {
  UNPAID = 'Unpaid',
  PARTIALLY_PAID = 'Partially Paid',
  PAID = 'Paid',
  OVERDUE = 'Overdue',
}

@Entity('monthly_bills')
export class MonthlyBill {
  @PrimaryGeneratedColumn({ name: 'bill_id' })
  billId: number;

  @Column({ name: 'resident_id' })
  residentId: number;

  @ManyToOne(() => Resident, (resident) => resident.monthlyBills, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'resident_id' })
  resident: Resident;

  @Column({ name: 'billing_month', type: 'date' })
  billingMonth: string;

  @Column({ name: 'amount_due', type: 'decimal', precision: 10, scale: 2 })
  amountDue: number;

  @Column({ name: 'due_date', type: 'date' })
  dueDate: string;

  @Column({ type: 'enum', enum: BillStatus, default: BillStatus.UNPAID })
  status: BillStatus;

  @OneToMany(() => Payment, (payment) => payment.bill)
  payments: Payment[];
}
