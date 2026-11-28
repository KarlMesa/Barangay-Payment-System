import { IsInt, Positive } from 'class-validator';

export class CreateReceiptDto {
  @IsInt()
  @Positive()
  paymentId: number;
}
