import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Receipt, ReceiptStatus } from './entities/receipt.entity';
import { Payment, PaymentStatus } from '../payments/entities/payment.entity';
import { CreateReceiptDto } from './dto/create-receipt.dto';

@Injectable()
export class ReceiptsService {
  constructor(
    @InjectRepository(Receipt)
    private readonly receiptsRepo: Repository<Receipt>,
    @InjectRepository(Payment)
    private readonly paymentsRepo: Repository<Payment>,
  ) {}

  async findAll(): Promise<Receipt[]> {
    return this.receiptsRepo.find({
      relations: ['payment', 'payment.bill', 'payment.bill.resident'],
      order: { receiptId: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Receipt> {
    const receipt = await this.receiptsRepo.findOne({
      where: { receiptId: id },
      relations: ['payment', 'payment.bill', 'payment.bill.resident'],
    });
    if (!receipt) {
      throw new NotFoundException(`Receipt with ID ${id} not found.`);
    }
    return receipt;
  }

  async issue(dto: CreateReceiptDto): Promise<Receipt> {
    const payment = await this.paymentsRepo.findOne({ where: { paymentId: dto.paymentId } });
    if (!payment) {
      throw new NotFoundException(`Payment with ID ${dto.paymentId} not found.`);
    }
    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new BadRequestException('Cannot issue a receipt for a voided payment.');
    }

    const existing = await this.receiptsRepo.findOne({ where: { paymentId: dto.paymentId } });
    if (existing) {
      throw new ConflictException('A receipt has already been issued for this payment.');
    }

    const year = new Date().getFullYear();
    const padded = String(dto.paymentId).padStart(6, '0');
    const receiptNumber = `BR-${year}-${padded}`;

    const receipt = this.receiptsRepo.create({
      paymentId: dto.paymentId,
      receiptNumber,
      status: ReceiptStatus.ACTIVE,
    });
    const saved = await this.receiptsRepo.save(receipt);
    return this.findOne(saved.receiptId);
  }

  async voidReceipt(id: number): Promise<Receipt> {
    const receipt = await this.findOne(id);
    if (receipt.status === ReceiptStatus.VOIDED) {
      throw new ConflictException('Receipt is already voided.');
    }
    receipt.status = ReceiptStatus.VOIDED;
    return this.receiptsRepo.save(receipt);
  }
}
