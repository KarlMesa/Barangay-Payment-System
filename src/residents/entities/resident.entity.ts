import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { MonthlyBill } from '../../monthly-bills/entities/monthly-bill.entity';

@Entity('residents')
export class Resident {
  @PrimaryGeneratedColumn({ name: 'resident_id' })
  residentId: number;

  @Column({ name: 'first_name', type: 'varchar', length: 50 })
  firstName: string;

  @Column({ name: 'last_name', type: 'varchar', length: 50 })
  lastName: string;

  @Column({ name: 'contact_number', type: 'varchar', length: 15 })
  contactNumber: string;

  @Column({ type: 'varchar', length: 255 })
  address: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => MonthlyBill, (bill) => bill.resident)
  monthlyBills: MonthlyBill[];
}
