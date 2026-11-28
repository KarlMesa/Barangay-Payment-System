import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  Request,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { CollectionReportsService } from './collection-reports.service';
import { GenerateReportDto } from './dto/generate-report.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/role.enum';

@Controller('collection-reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.TREASURER)
export class CollectionReportsController {
  constructor(private readonly reportsService: CollectionReportsService) {}

  @Get()
  generateByQuery(@Query('from') from: string, @Query('to') to: string, @Request() req: any) {
    return this.reportsService.generateAndSave(from, to, req.user.userId);
  }

  @Post()
  generateByBody(@Body() dto: GenerateReportDto, @Request() req: any) {
    return this.reportsService.generateAndSave(dto.from, dto.to, req.user.userId);
  }

  @Get('history')
  findAll() {
    return this.reportsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reportsService.findOne(id);
  }
}
