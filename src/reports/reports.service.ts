import { Injectable } from '@nestjs/common';
import { CreateReportDto } from './dtos/create-report.dto';
import { Report } from './report.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report) private reportsRepository: Repository<Report>,
  ) {}

  create(reportDto: CreateReportDto, user: User): Promise<Report> {
    const report = this.reportsRepository.create(reportDto);
    report.user = user;
    return this.reportsRepository.save(report);
  }

  async update(id: number, data: Partial<Report>): Promise<void> {
    const report = await this.reportsRepository.findOneBy({ id });

    if (!report) {
      throw new Error(`Report with id ${id} is not found.`);
    }

    Object.assign(report, data);

    await this.reportsRepository.save(report);
  }
}
