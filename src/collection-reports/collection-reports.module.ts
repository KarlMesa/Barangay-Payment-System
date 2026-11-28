import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CollectionReport } from './entities/collection-report.entity';
import { Payment } from '../payments/entities/payment.entity';
import { CollectionReportsService } from './collection-reports.service';
import { CollectionReportsController } from './collection-reports.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CollectionReport, Payment])],
  controllers: [CollectionReportsController],
  providers: [CollectionReportsService],
})
export class CollectionReportsModule {}
