import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CollectionReport } from './entities/collection-report.entity';
import { Payment, PaymentStatus } from '../payments/entities/payment.entity';

@Injectable()
export class CollectionReportsService {
  constructor(
    @InjectRepository(CollectionReport)
    private readonly reportsRepo: Repository<CollectionReport>,
    @InjectRepository(Payment)
    private readonly paymentsRepo: Repository<Payment>,
  ) {}

  async generateAndSave(from: string, to: string, userId: number): Promise<CollectionReport> {
    if (!from || !to) {
      throw new BadRequestException('Both "from" and "to" date query parameters are required (YYYY-MM-DD).');
    }
    if (new Date(from) > new Date(to)) {
      throw new BadRequestException('Invalid date range: "from" date cannot be after "to" date.');
    }

    const raw = await this.paymentsRepo
      .createQueryBuilder('payment')
      .select('COUNT(payment.paymentId)', 'count')
      .addSelect('COALESCE(SUM(payment.amount), 0)', 'total')
      .where('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .andWhere('DATE(payment.paymentDate) BETWEEN :from AND :to', { from, to })
      .getRawOne();

    const report = this.reportsRepo.create({
      generatedBy: userId,
      dateFrom: from,
      dateTo: to,
      totalTransactions: Number(raw?.count || 0),
      totalCollections: Number(raw?.total || 0),
    });

    const saved = await this.reportsRepo.save(report);
    return this.findOne(saved.reportId);
  }

  async findAll(): Promise<CollectionReport[]> {
    return this.reportsRepo.find({
      relations: ['generatedByUser'],
      order: { reportId: 'DESC' },
    });
  }

  async findOne(id: number): Promise<CollectionReport> {
    const report = await this.reportsRepo.findOne({
      where: { reportId: id },
      relations: ['generatedByUser'],
    });
    if (!report) {
      throw new NotFoundException(`Collection report with ID ${id} not found.`);
    }
    return report;
  }
}
