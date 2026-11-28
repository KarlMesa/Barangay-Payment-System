import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ReceiptsService } from './receipts.service';
import { CreateReceiptDto } from './dto/create-receipt.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/role.enum';

@Controller('receipts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReceiptsController {
  constructor(private readonly receiptsService: ReceiptsService) {}

  @Get()
  findAll() {
    return this.receiptsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.receiptsService.findOne(id);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.TREASURER)
  issue(@Body() dto: CreateReceiptDto) {
    return this.receiptsService.issue(dto);
  }

  @Patch(':id/void')
  @Roles(UserRole.ADMIN, UserRole.TREASURER)
  voidReceipt(@Param('id', ParseIntPipe) id: number) {
    return this.receiptsService.voidReceipt(id);
  }
}
