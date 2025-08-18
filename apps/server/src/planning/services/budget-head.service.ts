import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BudgetHead } from '../entities/budget-head.entity';
import { AuditService } from '../../common/services/audit.service';

@Injectable()
export class BudgetHeadService {
  constructor(
    @InjectRepository(BudgetHead)
    private budgetHeadRepository: Repository<BudgetHead>,
    private auditService: AuditService,
  ) {}

  async findAll(): Promise<BudgetHead[]> {
    return this.budgetHeadRepository.find({
      relations: ['fiscalYear'],
      order: { sortOrder: 'ASC' },
    });
  }

  async findByFiscalYear(fiscalYearId: string): Promise<BudgetHead[]> {
    return this.budgetHeadRepository.find({
      where: { fiscalYearId },
      relations: ['fiscalYear'],
      order: { sortOrder: 'ASC' },
    });
  }

  async findOne(id: string): Promise<BudgetHead> {
    const budgetHead = await this.budgetHeadRepository.findOne({
      where: { id },
      relations: ['fiscalYear', 'projectBudgets'],
    });

    if (!budgetHead) {
      throw new NotFoundException('Budget head not found');
    }

    return budgetHead;
  }
}
