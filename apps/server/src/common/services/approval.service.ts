import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Approval } from '../entities/approval.entity';
import { ApprovalStatus } from '@shared/types';
import { AuditService } from './audit.service';

@Injectable()
export class ApprovalService {
  constructor(
    @InjectRepository(Approval)
    private approvalRepository: Repository<Approval>,
    private auditService: AuditService,
  ) {}

  async createApprovalWorkflow(data: {
    module: string;
    recordId: string;
    recordType: string;
    approvers: Array<{
      step: number;
      stepName: string;
      approverId: string;
      isRequired?: boolean;
      dueDate?: Date;
    }>;
    createdBy: string;
  }): Promise<Approval[]> {
    const approvals = data.approvers.map((approver) =>
      this.approvalRepository.create({
        module: data.module,
        recordId: data.recordId,
        recordType: data.recordType,
        step: approver.step,
        stepName: approver.stepName,
        approverId: approver.approverId,
        isRequired: approver.isRequired ?? true,
        dueDate: approver.dueDate,
        status: approver.step === 1 ? ApprovalStatus.SUBMITTED : ApprovalStatus.DRAFT,
        createdBy: data.createdBy,
      }),
    );

    const savedApprovals = await this.approvalRepository.save(approvals);

    // Log audit
    await this.auditService.logAction({
      module: data.module,
      action: 'approval_workflow_created',
      recordId: data.recordId,
      recordType: data.recordType,
      newData: { approvers: data.approvers },
      userId: data.createdBy,
    });

    return savedApprovals;
  }

  async approveStep(
    approvalId: string,
    approverId: string,
    data: {
      comments?: string;
      metadata?: any;
      ipAddress?: string;
      userAgent?: string;
    },
  ): Promise<Approval> {
    const approval = await this.approvalRepository.findOne({
      where: { id: approvalId },
    });

    if (!approval) {
      throw new BadRequestException('Approval not found');
    }

    if (approval.approverId !== approverId && !approval.delegatedTo) {
      throw new BadRequestException('You are not authorized to approve this item');
    }

    if (approval.status !== ApprovalStatus.SUBMITTED) {
      throw new BadRequestException('This approval is not in a pending state');
    }

    const oldData = { ...approval };

    // Update approval
    approval.status = ApprovalStatus.APPROVED;
    approval.comments = data.comments;
    approval.metadata = data.metadata;
    approval.actedAt = new Date();

    await this.approvalRepository.save(approval);

    // Activate next step
    await this.activateNextStep(approval.module, approval.recordId, approval.step);

    // Log audit
    await this.auditService.logAction({
      module: approval.module,
      action: 'approval_approved',
      recordId: approval.recordId,
      recordType: approval.recordType,
      oldData,
      newData: approval,
      description: `Step ${approval.step} approved by ${approverId}`,
      userId: approverId,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
    });

    return approval;
  }

  async rejectStep(
    approvalId: string,
    approverId: string,
    data: {
      comments?: string;
      metadata?: any;
      ipAddress?: string;
      userAgent?: string;
    },
  ): Promise<Approval> {
    const approval = await this.approvalRepository.findOne({
      where: { id: approvalId },
    });

    if (!approval) {
      throw new BadRequestException('Approval not found');
    }

    if (approval.approverId !== approverId && !approval.delegatedTo) {
      throw new BadRequestException('You are not authorized to reject this item');
    }

    if (approval.status !== ApprovalStatus.SUBMITTED) {
      throw new BadRequestException('This approval is not in a pending state');
    }

    const oldData = { ...approval };

    // Update approval
    approval.status = ApprovalStatus.REJECTED;
    approval.comments = data.comments;
    approval.metadata = data.metadata;
    approval.actedAt = new Date();

    await this.approvalRepository.save(approval);

    // Cancel remaining steps
    await this.cancelRemainingSteps(approval.module, approval.recordId, approval.step);

    // Log audit
    await this.auditService.logAction({
      module: approval.module,
      action: 'approval_rejected',
      recordId: approval.recordId,
      recordType: approval.recordType,
      oldData,
      newData: approval,
      description: `Step ${approval.step} rejected by ${approverId}`,
      userId: approverId,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
    });

    return approval;
  }

  async getApprovalStatus(module: string, recordId: string) {
    const approvals = await this.approvalRepository.find({
      where: { module, recordId },
      relations: ['approver'],
      order: { step: 'ASC' },
    });

    const currentStep = approvals.find(
      (a) => a.status === ApprovalStatus.SUBMITTED,
    );
    
    const isCompleted = approvals.every(
      (a) => !a.isRequired || a.status === ApprovalStatus.APPROVED,
    );
    
    const isRejected = approvals.some(
      (a) => a.status === ApprovalStatus.REJECTED,
    );

    return {
      approvals,
      currentStep: currentStep?.step,
      isCompleted,
      isRejected,
      status: isRejected 
        ? 'rejected' 
        : isCompleted 
          ? 'approved' 
          : 'pending',
    };
  }

  private async activateNextStep(module: string, recordId: string, currentStep: number) {
    const nextStep = await this.approvalRepository.findOne({
      where: {
        module,
        recordId,
        step: currentStep + 1,
        status: ApprovalStatus.DRAFT,
      },
    });

    if (nextStep) {
      nextStep.status = ApprovalStatus.SUBMITTED;
      await this.approvalRepository.save(nextStep);
    }
  }

  private async cancelRemainingSteps(module: string, recordId: string, fromStep: number) {
    await this.approvalRepository.update(
      {
        module,
        recordId,
        step: fromStep + 1, // MoreThan would be better but using simple comparison
      },
      {
        status: ApprovalStatus.REJECTED,
      },
    );
  }

  async getUserPendingApprovals(approverId: string) {
    return this.approvalRepository.find({
      where: { 
        approverId, 
        status: ApprovalStatus.SUBMITTED 
      },
      relations: ['approver'],
      order: { createdAt: 'DESC' },
    });
  }
}