import { Injectable } from '@nestjs/common';
import { CreateReportDto } from './dtos/create-report.dto';
import { Report } from './report.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { GetEstimateDto } from './dtos/get-estimate.dto';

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

  async getEstimate({
    make,
    model,
    lat,
    lng,
    mileage,
    year,
  }: GetEstimateDto): Promise<{
    price: number;
  }> {
    const avgPrice = (await this.reportsRepository
      .createQueryBuilder()
      .select('IFNULL(AVG(price), 0)', 'price')
      .where('make = :make', { make })
      .andWhere('model = :model', { model })
      .andWhere('lat - :lat BETWEEN -5 AND 5', { lat })
      .andWhere('lng - :lng BETWEEN -5 AND 5', { lng })
      .andWhere('year - :year BETWEEN -3 AND 3', { year })
      .andWhere('approved = true')
      .orderBy('ABS(:mileage - mileage)', 'ASC')
      .setParameters({ mileage })
      .limit(3)
      .getRawOne()) as { price: number };

    return avgPrice;
  }
}
