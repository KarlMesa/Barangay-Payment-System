import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { MonthlyBillsService } from './monthly-bills.service';
import { CreateMonthlyBillDto } from './dto/create-monthly-bill.dto';
import { UpdateMonthlyBillDto } from './dto/update-monthly-bill.dto';
import { BillStatus } from './entities/monthly-bill.entity';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/role.enum';

@Controller('monthly-bills')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MonthlyBillsController {
  constructor(private readonly billsService: MonthlyBillsService) {}

  @Get()
  findAll(@Query('residentId') residentId?: string, @Query('status') status?: BillStatus) {
    return this.billsService.findAll(residentId ? Number(residentId) : undefined, status);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.billsService.findOne(id);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.TREASURER)
  create(@Body() dto: CreateMonthlyBillDto) {
    return this.billsService.create(dto);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.TREASURER)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMonthlyBillDto) {
    return this.billsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.billsService.remove(id);
  }
}
