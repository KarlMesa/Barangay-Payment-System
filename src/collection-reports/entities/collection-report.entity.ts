import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('collection_reports')
export class CollectionReport {
  @PrimaryGeneratedColumn({ name: 'report_id' })
  reportId: number;

  @Column({ name: 'generated_by' })
  generatedBy: number;

  @ManyToOne(() => User, (user) => user.generatedReports, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'generated_by' })
  generatedByUser: User;

  @Column({ name: 'date_from', type: 'date' })
  dateFrom: string;

  @Column({ name: 'date_to', type: 'date' })
  dateTo: string;

  @Column({ name: 'total_transactions', type: 'int', default: 0 })
  totalTransactions: number;

  @Column({ name: 'total_collections', type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalCollections: number;

  @CreateDateColumn({ name: 'generated_at' })
  generatedAt: Date;
}
