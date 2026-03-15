import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { RevenueReportsService } from './revenue-reports.service';
import { CreateRevenueReportDto } from './dto/create-revenue-report.dto';
import { UpdateRevenueReportDto } from './dto/update-revenue-report.dto';

@ApiTags('revenue-reports')
@Controller('revenue-reports')
export class RevenueReportsController {
  constructor(private readonly reportsService: RevenueReportsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new revenue report' })
  create(@Body() createReportDto: CreateRevenueReportDto) {
    return this.reportsService.create(createReportDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all revenue reports' })
  findAll() {
    return this.reportsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get revenue report by ID' })
  findOne(@Param('id') id: string) {
    return this.reportsService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update revenue report' })
  update(@Param('id') id: string, @Body() updateReportDto: UpdateRevenueReportDto) {
    return this.reportsService.update(+id, updateReportDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete revenue report' })
  remove(@Param('id') id: string) {
    return this.reportsService.remove(+id);
  }
}

