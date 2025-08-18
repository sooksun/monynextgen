import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Policy } from '../entities/policy.entity';
import { AuditService } from '../../common/services/audit.service';

@Injectable()
export class PolicyService {
  constructor(
    @InjectRepository(Policy)
    private policyRepository: Repository<Policy>,
    private auditService: AuditService,
  ) {}

  async findAll(): Promise<Policy[]> {
    return this.policyRepository.find({
      relations: ['fiscalYear', 'goals', 'plans'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByFiscalYear(fiscalYearId: string): Promise<Policy[]> {
    return this.policyRepository.find({
      where: { fiscalYearId },
      relations: ['fiscalYear', 'goals', 'plans'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Policy> {
    const policy = await this.policyRepository.findOne({
      where: { id },
      relations: ['fiscalYear', 'goals', 'goals.indicators', 'plans'],
    });

    if (!policy) {
      throw new NotFoundException('Policy not found');
    }

    return policy;
  }
}
