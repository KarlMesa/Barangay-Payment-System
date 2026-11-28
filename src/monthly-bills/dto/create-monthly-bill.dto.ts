import { IsDateString, IsEnum, IsInt, IsNumber, IsOptional, Positive } from 'class-validator';
import { BillStatus } from '../entities/monthly-bill.entity';

export class CreateMonthlyBillDto {
  @IsInt()
  @Positive()
  residentId: number;

  @IsDateString()
  billingMonth: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Positive()
  amountDue: number;

  @IsDateString()
  dueDate: string;

  @IsOptional()
  @IsEnum(BillStatus)
  status?: BillStatus;
}
