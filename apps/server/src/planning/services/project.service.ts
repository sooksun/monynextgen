import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from '../entities/project.entity';
import { ProjectBudget } from '../entities/project-budget.entity';
import { CreateProjectDto } from '../dto/create-project.dto';
import { PaginationDto, createPaginatedResult } from '../../common/dto/pagination.dto';
import { AuditService } from '../../common/services/audit.service';
import { ApprovalService } from '../../common/services/approval.service';

enum ApprovalStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  LOCKED = 'locked',
}

enum BudgetStatus {
  AVAILABLE = 'available',
  COMMITTED = 'committed',
  OBLIGATED = 'obligated',
  ACCRUED = 'accrued',
  PAID = 'paid',
}

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    @InjectRepository(ProjectBudget)
    private projectBudgetRepository: Repository<ProjectBudget>,
    private auditService: AuditService,
    private approvalService: ApprovalService,
  ) {}

  async create(createProjectDto: CreateProjectDto, createdBy: string): Promise<Project> {
    // Check if project code already exists
    const existingProject = await this.projectRepository.findOne({
      where: { code: createProjectDto.code },
    });

    if (existingProject) {
      throw new BadRequestException('Project code already exists');
    }

    // Validate dates
    if (createProjectDto.startDate >= createProjectDto.endDate) {
      throw new BadRequestException('End date must be after start date');
    }

    // Create project
    const project = this.projectRepository.create({
      ...createProjectDto,
      createdBy,
    });

    const savedProject = await this.projectRepository.save(project);

    // Create budget allocations if provided
    if (createProjectDto.budgetAllocations && createProjectDto.budgetAllocations.length > 0) {
      const budgetAllocations = createProjectDto.budgetAllocations.map(allocation =>
        this.projectBudgetRepository.create({
          projectId: savedProject.id,
          budgetHeadId: allocation.budgetHeadId,
          plannedAmount: allocation.plannedAmount,
          remarks: allocation.remarks,
          createdBy,
        })
      );

      await this.projectBudgetRepository.save(budgetAllocations);
    }

    // Log audit
    await this.auditService.logAction({
      module: 'planning',
      action: 'create',
      recordId: savedProject.id,
      recordType: 'project',
      newData: {
        code: savedProject.code,
        name: savedProject.name,
        totalBudget: savedProject.totalBudget,
      },
      userId: createdBy,
    });

    return this.findOne(savedProject.id);
  }

  async findAll(paginationDto: PaginationDto, filters?: {
    fiscalYearId?: string;
    planId?: string;
    status?: ApprovalStatus;
    budgetStatus?: BudgetStatus;
  }) {
    const { page, limit, search, sortBy, sortOrder } = paginationDto;
    
    const queryBuilder = this.projectRepository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.fiscalYear', 'fiscalYear')
      .leftJoinAndSelect('project.plan', 'plan')
      .leftJoinAndSelect('project.budgetAllocations', 'budgetAllocations')
      .leftJoinAndSelect('budgetAllocations.budgetHead', 'budgetHead');

    // Apply filters
    if (filters?.fiscalYearId) {
      queryBuilder.andWhere('project.fiscalYearId = :fiscalYearId', {
        fiscalYearId: filters.fiscalYearId,
      });
    }

    if (filters?.planId) {
      queryBuilder.andWhere('project.planId = :planId', {
        planId: filters.planId,
      });
    }

    if (filters?.status) {
      queryBuilder.andWhere('project.approvalStatus = :status', {
        status: filters.status,
      });
    }

    if (filters?.budgetStatus) {
      queryBuilder.andWhere('project.budgetStatus = :budgetStatus', {
        budgetStatus: filters.budgetStatus,
      });
    }

    if (search) {
      queryBuilder.andWhere(
        '(project.code LIKE :search OR project.name LIKE :search OR project.description LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Sorting
    const validSortFields = ['code', 'name', 'startDate', 'endDate', 'totalBudget', 'createdAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`project.${sortField}`, sortOrder);

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return createPaginatedResult(data, total, page, limit);
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id },
      relations: [
        'fiscalYear',
        'plan',
        'budgetAllocations',
        'budgetAllocations.budgetHead',
      ],
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  async submitForApproval(id: string, submittedBy: string): Promise<Project> {
    const project = await this.findOne(id);

    if (project.approvalStatus !== ApprovalStatus.DRAFT) {
      throw new BadRequestException('Project is not in draft status');
    }

    // Update project status
    project.approvalStatus = ApprovalStatus.SUBMITTED;
    await this.projectRepository.save(project);

    // Create approval workflow
    await this.approvalService.createApprovalWorkflow({
      module: 'planning',
      recordId: id,
      recordType: 'project',
      approvers: [
        {
          step: 1,
          stepName: 'Department Head',
          approverId: 'DEPT_HEAD_ID', // This should be dynamic based on department
          isRequired: true,
        },
        {
          step: 2,
          stepName: 'Director',
          approverId: 'DIRECTOR_ID', // This should be dynamic
          isRequired: true,
        },
      ],
      createdBy: submittedBy,
    });

    // Log audit
    await this.auditService.logAction({
      module: 'planning',
      action: 'submitted_for_approval',
      recordId: id,
      recordType: 'project',
      description: 'Project submitted for approval',
      userId: submittedBy,
    });

    return project;
  }

  async approve(id: string, approvedBy: string): Promise<Project> {
    const project = await this.findOne(id);

    // Check approval status
    const approvalStatus = await this.approvalService.getApprovalStatus('planning', id);
    
    if (!approvalStatus.isCompleted) {
      throw new BadRequestException('Project approval process is not completed');
    }

    // Update project status
    project.approvalStatus = ApprovalStatus.APPROVED;
    project.budgetStatus = BudgetStatus.COMMITTED as any; // Cast to match entity type
    project.approvedBy = approvedBy;
    project.approvedAt = new Date();

    await this.projectRepository.save(project);

    // Log audit
    await this.auditService.logAction({
      module: 'planning',
      action: 'approved',
      recordId: id,
      recordType: 'project',
      description: 'Project approved',
      userId: approvedBy,
    });

    return project;
  }

  async updateProgress(
    id: string,
    data: {
      progressPercentage: number;
      progressNote?: string;
    },
    updatedBy: string,
  ): Promise<Project> {
    const project = await this.findOne(id);

    if (data.progressPercentage < 0 || data.progressPercentage > 100) {
      throw new BadRequestException('Progress percentage must be between 0 and 100');
    }

    const oldData = {
      progressPercentage: project.progressPercentage,
      progressNote: project.progressNote,
    };

    // Update project
    project.progressPercentage = data.progressPercentage;
    project.progressNote = data.progressNote;
    project.updatedBy = updatedBy;

    await this.projectRepository.save(project);

    // Log audit
    await this.auditService.logAction({
      module: 'planning',
      action: 'progress_updated',
      recordId: id,
      recordType: 'project',
      oldData,
      newData: data,
      userId: updatedBy,
    });

    return project;
  }

  async getBudgetSummary(fiscalYearId?: string) {
    const queryBuilder = this.projectRepository
      .createQueryBuilder('project')
      .leftJoin('project.budgetAllocations', 'budget')
      .select([
        'project.budgetStatus as status',
        'COUNT(project.id) as projectCount',
        'SUM(project.totalBudget) as totalBudget',
        'SUM(budget.plannedAmount) as plannedAmount',
        'SUM(budget.committedAmount) as committedAmount',
        'SUM(budget.obligatedAmount) as obligatedAmount',
        'SUM(budget.accruedAmount) as accruedAmount',
        'SUM(budget.paidAmount) as paidAmount',
      ])
      .groupBy('project.budgetStatus');

    if (fiscalYearId) {
      queryBuilder.where('project.fiscalYearId = :fiscalYearId', { fiscalYearId });
    }

    return queryBuilder.getRawMany();
  }
}
