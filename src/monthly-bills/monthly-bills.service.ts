import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MonthlyBill, BillStatus } from './entities/monthly-bill.entity';
import { Resident } from '../residents/entities/resident.entity';
import { CreateMonthlyBillDto } from './dto/create-monthly-bill.dto';
import { UpdateMonthlyBillDto } from './dto/update-monthly-bill.dto';

@Injectable()
export class MonthlyBillsService {
  constructor(
    @InjectRepository(MonthlyBill)
    private readonly billsRepo: Repository<MonthlyBill>,
    @InjectRepository(Resident)
    private readonly residentsRepo: Repository<Resident>,
  ) {}

  async findAll(residentId?: number, status?: BillStatus) {
    const where: any = {};
    if (residentId) where.residentId = residentId;
    if (status) where.status = status;

    return this.billsRepo.find({
      where,
      relations: ['resident'],
      order: { billId: 'DESC' },
    });
  }

  async findOne(id: number): Promise<MonthlyBill> {
    const bill = await this.billsRepo.findOne({
      where: { billId: id },
      relations: ['resident', 'payments'],
    });
    if (!bill) {
      throw new NotFoundException(`Monthly bill with ID ${id} not found.`);
    }
    return bill;
  }

  async create(dto: CreateMonthlyBillDto): Promise<MonthlyBill> {
    const resident = await this.residentsRepo.findOne({ where: { residentId: dto.residentId } });
    if (!resident) {
      throw new NotFoundException(`Resident with ID ${dto.residentId} not found.`);
    }

    const existing = await this.billsRepo.findOne({
      where: { residentId: dto.residentId, billingMonth: dto.billingMonth },
    });
    if (existing) {
      throw new ConflictException('A monthly bill already exists for this resident and billing month.');
    }

    const bill = this.billsRepo.create({
      residentId: dto.residentId,
      billingMonth: dto.billingMonth,
      amountDue: dto.amountDue,
      dueDate: dto.dueDate,
      status: dto.status ?? BillStatus.UNPAID,
    });
    return this.billsRepo.save(bill);
  }

  async update(id: number, dto: UpdateMonthlyBillDto): Promise<MonthlyBill> {
    const bill = await this.findOne(id);
    Object.assign(bill, dto);
    return this.billsRepo.save(bill);
  }

  async remove(id: number): Promise<{ message: string }> {
    const bill = await this.findOne(id);
    await this.billsRepo.remove(bill);
    return { message: `Monthly bill #${id} deleted successfully.` };
  }
}
