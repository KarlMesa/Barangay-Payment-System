import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MonthlyBill } from './entities/monthly-bill.entity';
import { Resident } from '../residents/entities/resident.entity';
import { MonthlyBillsService } from './monthly-bills.service';
import { MonthlyBillsController } from './monthly-bills.controller';

@Module({
  imports: [TypeOrmModule.forFeature([MonthlyBill, Resident])],
  controllers: [MonthlyBillsController],
  providers: [MonthlyBillsService],
  exports: [MonthlyBillsService, TypeOrmModule],
})
export class MonthlyBillsModule {}
