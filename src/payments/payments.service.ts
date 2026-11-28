import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { MonthlyBill, BillStatus } from '../monthly-bills/entities/monthly-bill.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentsRepo: Repository<Payment>,
    @InjectRepository(MonthlyBill)
    private readonly billsRepo: Repository<MonthlyBill>,
  ) {}

  async findAll(residentId?: number, status?: PaymentStatus) {
    const qb = this.paymentsRepo
      .createQueryBuilder('payment')
      .leftJoinAndSelect('payment.bill', 'bill')
      .leftJoinAndSelect('bill.resident', 'resident')
      .leftJoinAndSelect('payment.recordedByUser', 'recordedByUser')
      .orderBy('payment.paymentId', 'DESC');

    if (residentId) {
      qb.andWhere('bill.residentId = :residentId', { residentId });
    }
    if (status) {
      qb.andWhere('payment.status = :status', { status });
    }
    return qb.getMany();
  }

  async findOne(id: number): Promise<Payment> {
    const payment = await this.paymentsRepo.findOne({
      where: { paymentId: id },
      relations: ['bill', 'bill.resident', 'recordedByUser', 'receipt'],
    });
    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found.`);
    }
    return payment;
  }

  async create(dto: CreatePaymentDto, userId: number): Promise<Payment> {
    const bill = await this.billsRepo.findOne({
      where: { billId: dto.billId },
      relations: ['payments'],
    });
    if (!bill) {
      throw new NotFoundException(`Monthly bill with ID ${dto.billId} not found.`);
    }
    if (bill.status === BillStatus.PAID) {
      throw new ConflictException('This monthly bill is already fully paid.');
    }

    const totalPreviouslyPaid = (bill.payments || [])
      .filter((p) => p.status === PaymentStatus.COMPLETED)
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const remainingBalance = Number(bill.amountDue) - totalPreviouslyPaid;
    if (dto.amount > remainingBalance) {
      throw new BadRequestException(
        `Payment amount (${dto.amount}) exceeds remaining balance (${remainingBalance.toFixed(2)}).`,
      );
    }

    const payment = this.paymentsRepo.create({
      billId: dto.billId,
      amount: dto.amount,
      paymentMethod: dto.paymentMethod,
      referenceNumber: dto.referenceNumber ?? null,
      status: PaymentStatus.COMPLETED,
      recordedBy: userId,
    });
    const savedPayment = await this.paymentsRepo.save(payment);

    const newTotalPaid = totalPreviouslyPaid + Number(dto.amount);
    bill.status = newTotalPaid >= Number(bill.amountDue) ? BillStatus.PAID : BillStatus.PARTIALLY_PAID;
    await this.billsRepo.save(bill);

    return this.findOne(savedPayment.paymentId);
  }

  async voidPayment(id: number): Promise<Payment> {
    const payment = await this.findOne(id);
    if (payment.status === PaymentStatus.VOIDED) {
      throw new ConflictException('Payment is already voided.');
    }

    payment.status = PaymentStatus.VOIDED;
    await this.paymentsRepo.save(payment);

    // Recalculate parent bill status
    const bill = await this.billsRepo.findOne({
      where: { billId: payment.billId },
      relations: ['payments'],
    });
    if (bill) {
      const validPaid = (bill.payments || [])
        .filter((p) => p.status === PaymentStatus.COMPLETED)
        .reduce((sum, p) => sum + Number(p.amount), 0);
      if (validPaid <= 0) {
        bill.status = BillStatus.UNPAID;
      } else if (validPaid < Number(bill.amountDue)) {
        bill.status = BillStatus.PARTIALLY_PAID;
      } else {
        bill.status = BillStatus.PAID;
      }
      await this.billsRepo.save(bill);
    }

    return this.findOne(id);
  }
}
