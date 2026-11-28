import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { UserRole } from '../../common/enums/role.enum';
import { Payment } from '../../payments/entities/payment.entity';
import { CollectionReport } from '../../collection-reports/entities/collection-report.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn({ name: 'user_id' })
  userId: number;

  @Column({ name: 'full_name', type: 'varchar', length: 100 })
  fullName: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255, select: false })
  passwordHash: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.STAFF })
  role: UserRole;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => Payment, (payment) => payment.recordedByUser)
  recordedPayments: Payment[];

  @OneToMany(() => CollectionReport, (report) => report.generatedByUser)
  generatedReports: CollectionReport[];
}
