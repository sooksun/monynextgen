import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FiscalYear } from '../entities/fiscal-year.entity';
import { AuditService } from '../../common/services/audit.service';

@Injectable()
export class FiscalYearService {
  constructor(
    @InjectRepository(FiscalYear)
    private fiscalYearRepository: Repository<FiscalYear>,
    private auditService: AuditService,
  ) {}

  async findAll(): Promise<FiscalYear[]> {
    return this.fiscalYearRepository.find({
      order: { year: 'DESC' },
    });
  }

  async findOne(id: string): Promise<FiscalYear> {
    const fiscalYear = await this.fiscalYearRepository.findOne({
      where: { id },
      relations: ['budgetHeads', 'policies', 'projects'],
    });

    if (!fiscalYear) {
      throw new NotFoundException('Fiscal year not found');
    }

    return fiscalYear;
  }

  async getCurrentFiscalYear(): Promise<FiscalYear | null> {
    const now = new Date();
    return this.fiscalYearRepository.findOne({
      where: {
        startDate: new Date(now.getFullYear() - 1, 9, 1), // October 1st
        endDate: new Date(now.getFullYear(), 8, 30), // September 30th
      },
    });
  }
}
