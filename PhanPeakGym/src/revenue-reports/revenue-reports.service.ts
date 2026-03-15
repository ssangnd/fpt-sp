import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RevenueReport } from '../entities/revenue-report.entity';
import { CreateRevenueReportDto } from './dto/create-revenue-report.dto';
import { UpdateRevenueReportDto } from './dto/update-revenue-report.dto';

@Injectable()
export class RevenueReportsService {
  constructor(
    @InjectRepository(RevenueReport)
    private reportsRepository: Repository<RevenueReport>,
  ) {}

  create(createReportDto: CreateRevenueReportDto): Promise<RevenueReport> {
    const report = this.reportsRepository.create(createReportDto);
    return this.reportsRepository.save(report);
  }

  findAll(): Promise<RevenueReport[]> {
    return this.reportsRepository.find({
      order: { date: 'DESC' },
    });
  }

  findOne(id: number): Promise<RevenueReport> {
    return this.reportsRepository.findOne({ where: { id } });
  }

  async update(id: number, updateReportDto: UpdateRevenueReportDto): Promise<RevenueReport> {
    await this.reportsRepository.update(id, updateReportDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.reportsRepository.delete(id);
  }
}

