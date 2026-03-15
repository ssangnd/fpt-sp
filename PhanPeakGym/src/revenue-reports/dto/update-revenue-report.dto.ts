import { PartialType } from '@nestjs/swagger';
import { CreateRevenueReportDto } from './create-revenue-report.dto';

export class UpdateRevenueReportDto extends PartialType(CreateRevenueReportDto) {}

