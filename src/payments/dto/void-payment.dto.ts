import { IsEnum } from 'class-validator';
import { PaymentStatus } from '../entities/payment.entity';

export class VoidPaymentDto {
  @IsEnum(PaymentStatus)
  status: PaymentStatus;
}
