import { IsDateString, IsEnum, IsNumber, IsOptional, Positive } from 'class-validator';
import { BillStatus } from '../entities/monthly-bill.entity';

export class UpdateMonthlyBillDto {
  @IsOptional()
  @IsDateString()
  billingMonth?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Positive()
  amountDue?: number;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsEnum(BillStatus)
  status?: BillStatus;
}
