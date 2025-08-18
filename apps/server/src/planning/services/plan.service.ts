import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan } from '../entities/plan.entity';
import { AuditService } from '../../common/services/audit.service';

@Injectable()
export class PlanService {
  constructor(
    @InjectRepository(Plan)
    private planRepository: Repository<Plan>,
    private auditService: AuditService,
  ) {}

  async findAll(): Promise<Plan[]> {
    return this.planRepository.find({
      relations: ['policy', 'tasks', 'projects'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByPolicy(policyId: string): Promise<Plan[]> {
    return this.planRepository.find({
      where: { policyId },
      relations: ['policy', 'tasks', 'projects'],
      order: { sortOrder: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Plan> {
    const plan = await this.planRepository.findOne({
      where: { id },
      relations: ['policy', 'tasks', 'tasks.kpis', 'projects'],
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    return plan;
  }
}
