import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entities/payment.entity';
import { APInvoice } from '../entities/ap-invoice.entity';
import { ProjectBudget } from '../../planning/entities/project-budget.entity';

// Import enums
enum PaymentMethod {
  CHEQUE = 'cheque',
  TRANSFER = 'transfer',
  CASH = 'cash',
  OTHER = 'other',
}

enum PaymentStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  PROCESSED = 'processed',
  POSTED = 'posted',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export interface CreatePaymentDto {
  invoiceId: string;
  paymentMethod: PaymentMethod;
  paymentDate: Date;
  amount: number;
  chequeNo?: string;
  bankAccountId?: string;
  reference?: string;
  description?: string;
  attachments?: any;
  notes?: string;
}

export interface UpdatePaymentDto extends Partial<CreatePaymentDto> {}

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(APInvoice)
    private apInvoiceRepository: Repository<APInvoice>,
    @InjectRepository(ProjectBudget)
    private projectBudgetRepository: Repository<ProjectBudget>,
  ) {}

  async create(createDto: CreatePaymentDto, createdBy: string): Promise<Payment> {
    // Validate invoice exists and is approved
    const invoice = await this.apInvoiceRepository.findOne({
      where: { id: createDto.invoiceId },
      relations: ['contract', 'vendor'],
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (invoice.status !== 'approved') {
      throw new BadRequestException('Invoice must be approved before payment');
    }

    // Check if payment amount doesn't exceed invoice amount
    const existingPayments = await this.paymentRepository.find({
      where: { invoiceId: createDto.invoiceId },
    });

    const totalPaid = existingPayments.reduce((sum, payment) => sum + payment.amount, 0);
    
    if (totalPaid + createDto.amount > invoice.netAmount) {
      throw new BadRequestException('Payment amount exceeds invoice amount');
    }

    // Check for duplicate cheque number if payment method is cheque
    if (createDto.paymentMethod === PaymentMethod.CHEQUE && createDto.chequeNo) {
      const existingCheque = await this.paymentRepository.findOne({
        where: { chequeNo: createDto.chequeNo },
      });

      if (existingCheque) {
        throw new ConflictException('Cheque number already exists');
      }
    }

    // Generate payment number
    const year = new Date().getFullYear();
    const count = await this.paymentRepository.count() + 1;
    const paymentNo = `PAY${year}-${count.toString().padStart(6, '0')}`;

    const payment = this.paymentRepository.create({
      paymentNo,
      invoiceId: createDto.invoiceId,
      paymentMethod: createDto.paymentMethod as any,
      paymentDate: createDto.paymentDate,
      amount: createDto.amount,
      chequeNo: createDto.chequeNo,
      bankAccount: createDto.bankAccountId,
      transferReference: createDto.reference,
      description: createDto.description,
      attachments: createDto.attachments,
      notes: createDto.notes,
      status: PaymentStatus.DRAFT as any,
      createdBy,
    });

    return this.paymentRepository.save(payment);
  }

  async findAll(
    page = 1, 
    limit = 10, 
    search?: string, 
    status?: PaymentStatus,
    paymentMethod?: PaymentMethod,
    invoiceId?: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<{
    data: Payment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const query = this.paymentRepository
      .createQueryBuilder('payment')
      .leftJoinAndSelect('payment.invoice', 'invoice')
      .leftJoinAndSelect('invoice.vendor', 'vendor')
      .leftJoinAndSelect('invoice.contract', 'contract');

    if (search) {
      query.andWhere(
        '(payment.paymentNo LIKE :search OR payment.chequeNumber LIKE :search OR vendor.name LIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (status) {
      query.andWhere('payment.status = :status', { status });
    }

    if (paymentMethod) {
      query.andWhere('payment.paymentMethod = :paymentMethod', { paymentMethod });
    }

    if (invoiceId) {
      query.andWhere('payment.invoiceId = :invoiceId', { invoiceId });
    }

    if (startDate) {
      query.andWhere('payment.paymentDate >= :startDate', { startDate });
    }

    if (endDate) {
      query.andWhere('payment.paymentDate <= :endDate', { endDate });
    }

    query.orderBy('payment.createdAt', 'DESC');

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

  async findOne(id: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: ['invoice', 'invoice.vendor', 'invoice.contract'],
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async update(id: string, updateDto: UpdatePaymentDto, updatedBy: string): Promise<Payment> {
    const payment = await this.findOne(id);

    // Only allow updates if status is draft
    if (payment.status !== PaymentStatus.DRAFT) {
      throw new BadRequestException('Can only update payments in draft status');
    }

    // Check cheque number uniqueness if being updated
    if (updateDto.chequeNo && updateDto.chequeNo !== payment.chequeNo) {
      const existingCheque = await this.paymentRepository.findOne({
        where: { chequeNo: updateDto.chequeNo },
      });

      if (existingCheque) {
        throw new ConflictException('Cheque number already exists');
      }
    }

    Object.assign(payment, updateDto, { updatedBy });
    return this.paymentRepository.save(payment);
  }

  async updateStatus(id: string, status: PaymentStatus, updatedBy: string, notes?: string): Promise<Payment> {
    const payment = await this.findOne(id);

    // Validate status transition
    const validTransitions = this.getValidStatusTransitions(payment.status);
    if (!validTransitions.includes(status)) {
      throw new BadRequestException(`Invalid status transition from ${payment.status} to ${status}`);
    }

    // When payment is posted, update project budget and invoice status
    if (status === PaymentStatus.POSTED && payment.status !== PaymentStatus.POSTED) {
      await this.updateProjectBudgetOnPayment(payment);
      await this.updateInvoiceStatusOnPayment(payment);
    }

    const updateData: any = { status, updatedBy };

    switch (status) {
      case PaymentStatus.APPROVED:
        updateData.approvedDate = new Date();
        updateData.approvedBy = updatedBy;
        if (notes) updateData.approvalNotes = notes;
        break;
      case PaymentStatus.PROCESSED:
        updateData.processedDate = new Date();
        updateData.processedBy = updatedBy;
        if (notes) updateData.processingNotes = notes;
        break;
      case PaymentStatus.CANCELLED:
        if (notes) updateData.cancellationNotes = notes;
        break;
    }

    Object.assign(payment, updateData);
    await this.paymentRepository.save(payment);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const payment = await this.findOne(id);

    // Only allow deletion if status is draft
    if (payment.status !== PaymentStatus.DRAFT) {
      throw new BadRequestException('Can only delete payments in draft status');
    }

    await this.paymentRepository.remove(payment);
  }

  private getValidStatusTransitions(currentStatus: PaymentStatus): PaymentStatus[] {
    const transitions: Record<PaymentStatus, PaymentStatus[]> = {
      [PaymentStatus.DRAFT]: [PaymentStatus.SUBMITTED, PaymentStatus.CANCELLED],
      [PaymentStatus.SUBMITTED]: [PaymentStatus.APPROVED, PaymentStatus.REJECTED],
      [PaymentStatus.APPROVED]: [PaymentStatus.PROCESSED, PaymentStatus.CANCELLED],
      [PaymentStatus.PROCESSED]: [PaymentStatus.POSTED],
      [PaymentStatus.POSTED]: [],
      [PaymentStatus.REJECTED]: [PaymentStatus.DRAFT],
      [PaymentStatus.CANCELLED]: [],
    };

    return transitions[currentStatus] || [];
  }

  private async updateProjectBudgetOnPayment(payment: Payment): Promise<void> {
    const invoice = payment.invoice;
    if (!invoice.contractId) return;

    // This is a simplified implementation
    // In a full system, you'd need to properly track which budget head this payment affects
    const projectBudgets = await this.projectBudgetRepository.find({
      where: { projectId: invoice.contractId }, // Simplified mapping
    });

    if (projectBudgets.length > 0) {
      const primaryBudget = projectBudgets[0];
      await this.projectBudgetRepository.update(
        { id: primaryBudget.id },
        { paidAmount: primaryBudget.paidAmount + payment.amount }
      );
    }
  }

  private async updateInvoiceStatusOnPayment(payment: Payment): Promise<void> {
    const invoice = payment.invoice;
    
    // Get total payments for this invoice
    const allPayments = await this.paymentRepository.find({
      where: { 
        invoiceId: payment.invoiceId,
        status: PaymentStatus.POSTED 
      },
    });

    const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0);

    // Update invoice status based on payment amount
    let newStatus: string;
    if (totalPaid >= invoice.netAmount) {
      newStatus = 'paid';
    } else if (totalPaid > 0) {
      newStatus = 'partially_paid';
    } else {
      newStatus = invoice.status; // No change
    }

    if (newStatus !== invoice.status) {
      await this.apInvoiceRepository.update(
        { id: payment.invoiceId },
        { status: newStatus as any }
      );
    }
  }

  async findByInvoice(invoiceId: string): Promise<Payment[]> {
    return this.paymentRepository.find({
      where: { invoiceId },
      order: { createdAt: 'DESC' },
    });
  }

  async getStatusSummary(): Promise<Record<PaymentStatus, number>> {
    const result = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('payment.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('payment.status')
      .getRawMany();

    const summary: Record<PaymentStatus, number> = {
      [PaymentStatus.DRAFT]: 0,
      [PaymentStatus.SUBMITTED]: 0,
      [PaymentStatus.APPROVED]: 0,
      [PaymentStatus.PROCESSED]: 0,
      [PaymentStatus.POSTED]: 0,
      [PaymentStatus.REJECTED]: 0,
      [PaymentStatus.CANCELLED]: 0,
    };

    result.forEach(row => {
      summary[row.status as PaymentStatus] = parseInt(row.count, 10);
    });

    return summary;
  }

  async getTotalAmountsByStatus(): Promise<Record<PaymentStatus, number>> {
    const result = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('payment.status', 'status')
      .addSelect('SUM(payment.amount)', 'total')
      .groupBy('payment.status')
      .getRawMany();

    const summary: Record<PaymentStatus, number> = {
      [PaymentStatus.DRAFT]: 0,
      [PaymentStatus.SUBMITTED]: 0,
      [PaymentStatus.APPROVED]: 0,
      [PaymentStatus.PROCESSED]: 0,
      [PaymentStatus.POSTED]: 0,
      [PaymentStatus.REJECTED]: 0,
      [PaymentStatus.CANCELLED]: 0,
    };

    result.forEach(row => {
      summary[row.status as PaymentStatus] = parseFloat(row.total) || 0;
    });

    return summary;
  }
}
