import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PurchaseRequest } from '../entities/purchase-request.entity';
import { PRItem } from '../entities/pr-item.entity';
import { Project } from '../../planning/entities/project.entity';
import { ProjectBudget } from '../../planning/entities/project-budget.entity';
import { ProcurementMethod } from '../entities/procurement-method.entity';

// Import enums
enum PRStatus {
  DRAFT = 'draft',
  BUDGET_CHECK = 'budget_check',
  PLANNING_APPROVED = 'planning_approved',
  PROCUREMENT_PROCESSING = 'procurement_processing',
  AWARDED = 'awarded',
  CLOSED = 'closed',
  CANCELLED = 'cancelled',
}

enum PRUrgency {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

export interface CreatePRItemDto {
  lineNumber: number;
  itemCode?: string;
  itemName: string;
  description?: string;
  specifications?: string;
  quantity: number;
  unit: string;
  estimatedUnitPrice: number;
  estimatedTotalPrice: number;
  notes?: string;
  technicalSpecs?: object;
}

export interface CreatePurchaseRequestDto {
  projectId: string;
  procurementMethodId: string;
  title: string;
  purpose: string;
  specifications?: string;
  urgency?: PRUrgency;
  requiredDate?: Date;
  items: CreatePRItemDto[];
  selectedVendorId?: string;
  attachments?: any;
}

export interface UpdatePurchaseRequestDto extends Partial<CreatePurchaseRequestDto> {}

@Injectable()
export class PurchaseRequestService {
  constructor(
    @InjectRepository(PurchaseRequest)
    private purchaseRequestRepository: Repository<PurchaseRequest>,
    @InjectRepository(PRItem)
    private prItemRepository: Repository<PRItem>,
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    @InjectRepository(ProjectBudget)
    private projectBudgetRepository: Repository<ProjectBudget>,
    @InjectRepository(ProcurementMethod)
    private procurementMethodRepository: Repository<ProcurementMethod>,
  ) {}

  async create(createDto: CreatePurchaseRequestDto, createdBy: string): Promise<PurchaseRequest> {
    // Validate project exists
    const project = await this.projectRepository.findOne({
      where: { id: createDto.projectId },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Validate procurement method exists
    const procurementMethod = await this.procurementMethodRepository.findOne({
      where: { id: createDto.procurementMethodId },
    });
    if (!procurementMethod) {
      throw new NotFoundException('Procurement method not found');
    }

    // Calculate total request amount
    const totalRequest = createDto.items.reduce((sum, item) => sum + item.estimatedTotalPrice, 0);

    // For now, we'll check against the project's total budget rather than individual budget heads
    // since PRItem doesn't have budgetHeadId in the current schema
    const projectBudgets = await this.projectBudgetRepository.find({
      where: { projectId: createDto.projectId },
    });

    const totalPlanned = projectBudgets.reduce((sum, budget) => sum + budget.plannedAmount, 0);
    const totalCommitted = projectBudgets.reduce((sum, budget) => sum + budget.committedAmount, 0);
    const totalObligated = projectBudgets.reduce((sum, budget) => sum + budget.obligatedAmount, 0);
    const totalAccrued = projectBudgets.reduce((sum, budget) => sum + budget.accruedAmount, 0);

    const availableAmount = totalPlanned - totalCommitted - totalObligated - totalAccrued;

    if (totalRequest > availableAmount) {
      throw new BadRequestException(
        `Insufficient budget. Requested: ${totalRequest}, Available: ${availableAmount}`
      );
    }

    // Generate PR number
    const year = new Date().getFullYear();
    const count = await this.purchaseRequestRepository.count() + 1;
    const prNo = `PR${year}-${count.toString().padStart(4, '0')}`;

    // Create PR
    const purchaseRequest = this.purchaseRequestRepository.create({
      prNo,
      projectId: createDto.projectId,
      procurementMethodId: createDto.procurementMethodId,
      title: createDto.title,
      purpose: createDto.purpose,
      specifications: createDto.specifications,
      totalRequest,
      urgency: createDto.urgency || PRUrgency.NORMAL,
      requiredDate: createDto.requiredDate,
      selectedVendorId: createDto.selectedVendorId,
      attachments: createDto.attachments,
      createdBy,
    });

    const savedPR = await this.purchaseRequestRepository.save(purchaseRequest);

    // Create PR items
    const prItems = createDto.items.map(item => 
      this.prItemRepository.create({
        ...item,
        purchaseRequestId: savedPR.id,
        createdBy,
      })
    );

    await this.prItemRepository.save(prItems);

    // Update total committed amount (simplified - we'll distribute across budget heads in a more advanced version)
    if (projectBudgets.length > 0) {
      const primaryBudget = projectBudgets[0]; // Use first budget head for simplicity
      await this.projectBudgetRepository.update(
        { id: primaryBudget.id },
        { committedAmount: primaryBudget.committedAmount + totalRequest }
      );
    }

    return this.findOne(savedPR.id);
  }

  async findAll(
    page = 1, 
    limit = 10, 
    search?: string, 
    status?: PRStatus,
    projectId?: string,
    urgency?: PRUrgency
  ): Promise<{
    data: PurchaseRequest[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const query = this.purchaseRequestRepository
      .createQueryBuilder('pr')
      .leftJoinAndSelect('pr.project', 'project')
      .leftJoinAndSelect('pr.procurementMethod', 'method')
      .leftJoinAndSelect('pr.selectedVendor', 'vendor')
      .leftJoinAndSelect('pr.items', 'items');

    if (search) {
      query.andWhere(
        '(pr.prNo LIKE :search OR pr.title LIKE :search OR project.name LIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (status) {
      query.andWhere('pr.status = :status', { status });
    }

    if (projectId) {
      query.andWhere('pr.projectId = :projectId', { projectId });
    }

    if (urgency) {
      query.andWhere('pr.urgency = :urgency', { urgency });
    }

    query.orderBy('pr.createdAt', 'DESC');

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<PurchaseRequest> {
    const pr = await this.purchaseRequestRepository.findOne({
      where: { id },
      relations: [
        'project',
        'procurementMethod', 
        'selectedVendor',
        'items',
        'contracts',
      ],
    });

    if (!pr) {
      throw new NotFoundException('Purchase request not found');
    }

    return pr;
  }

  async update(id: string, updateDto: UpdatePurchaseRequestDto, updatedBy: string): Promise<PurchaseRequest> {
    const pr = await this.findOne(id);

    // Only allow updates if status is draft
    if (pr.status !== PRStatus.DRAFT) {
      throw new BadRequestException('Can only update purchase requests in draft status');
    }

    // If items are being updated, recalculate total
    if (updateDto.items) {
      const newTotal = updateDto.items.reduce((sum, item) => sum + item.estimatedTotalPrice, 0);

      // Remove old items and create new ones
      await this.prItemRepository.delete({ purchaseRequestId: id });
      
      const prItems = updateDto.items.map(item => 
        this.prItemRepository.create({
          ...item,
          purchaseRequestId: id,
          createdBy: updatedBy,
        })
      );

      await this.prItemRepository.save(prItems);

      // Update the total request amount
      pr.totalRequest = newTotal;
    }

    Object.assign(pr, updateDto, { updatedBy });
    await this.purchaseRequestRepository.save(pr);

    return this.findOne(id);
  }

  async updateStatus(id: string, status: PRStatus, updatedBy: string, notes?: string): Promise<PurchaseRequest> {
    const pr = await this.findOne(id);

    // Validate status transition
    const validTransitions = this.getValidStatusTransitions(pr.status);
    if (!validTransitions.includes(status)) {
      throw new BadRequestException(`Invalid status transition from ${pr.status} to ${status}`);
    }

    // Update status-specific fields
    const updateData: any = { status, updatedBy };

    switch (status) {
      case PRStatus.BUDGET_CHECK:
        updateData.budgetCheckDate = new Date();
        updateData.budgetCheckBy = updatedBy;
        if (notes) updateData.budgetCheckNotes = notes;
        break;
      case PRStatus.PLANNING_APPROVED:
        updateData.planningApprovedDate = new Date();
        updateData.planningApprovedBy = updatedBy;
        if (notes) updateData.planningApprovalNotes = notes;
        break;
      case PRStatus.PROCUREMENT_PROCESSING:
        updateData.procurementStartDate = new Date();
        if (notes) updateData.procurementNotes = notes;
        break;
    }

    Object.assign(pr, updateData);
    await this.purchaseRequestRepository.save(pr);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const pr = await this.findOne(id);

    // Only allow deletion if status is draft
    if (pr.status !== PRStatus.DRAFT) {
      throw new BadRequestException('Can only delete purchase requests in draft status');
    }

    // Reverse budget committed amount (simplified)
    const projectBudgets = await this.projectBudgetRepository.find({
      where: { projectId: pr.projectId },
    });

    if (projectBudgets.length > 0) {
      const primaryBudget = projectBudgets[0];
      await this.projectBudgetRepository.update(
        { id: primaryBudget.id },
        { committedAmount: Math.max(0, primaryBudget.committedAmount - pr.totalRequest) }
      );
    }

    // Delete items first
    await this.prItemRepository.delete({ purchaseRequestId: id });
    
    // Delete PR
    await this.purchaseRequestRepository.remove(pr);
  }

  private getValidStatusTransitions(currentStatus: PRStatus): PRStatus[] {
    const transitions: Record<PRStatus, PRStatus[]> = {
      [PRStatus.DRAFT]: [PRStatus.BUDGET_CHECK, PRStatus.CANCELLED],
      [PRStatus.BUDGET_CHECK]: [PRStatus.PLANNING_APPROVED, PRStatus.DRAFT, PRStatus.CANCELLED],
      [PRStatus.PLANNING_APPROVED]: [PRStatus.PROCUREMENT_PROCESSING, PRStatus.CANCELLED],
      [PRStatus.PROCUREMENT_PROCESSING]: [PRStatus.AWARDED, PRStatus.CANCELLED],
      [PRStatus.AWARDED]: [PRStatus.CLOSED],
      [PRStatus.CLOSED]: [],
      [PRStatus.CANCELLED]: [],
    };

    return transitions[currentStatus] || [];
  }

  async findByProject(projectId: string): Promise<PurchaseRequest[]> {
    return this.purchaseRequestRepository.find({
      where: { projectId },
      relations: ['items', 'procurementMethod', 'selectedVendor'],
      order: { createdAt: 'DESC' },
    });
  }

  async getStatusSummary(): Promise<Record<PRStatus, number>> {
    const result = await this.purchaseRequestRepository
      .createQueryBuilder('pr')
      .select('pr.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('pr.status')
      .getRawMany();

    const summary: Record<PRStatus, number> = {
      [PRStatus.DRAFT]: 0,
      [PRStatus.BUDGET_CHECK]: 0,
      [PRStatus.PLANNING_APPROVED]: 0,
      [PRStatus.PROCUREMENT_PROCESSING]: 0,
      [PRStatus.AWARDED]: 0,
      [PRStatus.CLOSED]: 0,
      [PRStatus.CANCELLED]: 0,
    };

    result.forEach(row => {
      summary[row.status as PRStatus] = parseInt(row.count, 10);
    });

    return summary;
  }
}
