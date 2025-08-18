import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { APInvoice } from '../entities/ap-invoice.entity';
import { Contract } from '../../procurement/entities/contract.entity';
import { Vendor } from '../../procurement/entities/vendor.entity';
import { GoodsReceipt } from '../../procurement/entities/goods-receipt.entity';
import { ProjectBudget } from '../../planning/entities/project-budget.entity';

// Import enums
enum InvoiceType {
  GOODS = 'goods',
  SERVICES = 'services',
  UTILITIES = 'utilities',
  OTHER = 'other',
}

enum InvoiceStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  VERIFIED = 'verified',
  APPROVED = 'approved',
  PAID = 'paid',
  PARTIALLY_PAID = 'partially_paid',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export interface CreateAPInvoiceDto {
  invoiceNo: string;
  supplierInvoiceNo?: string;
  contractId?: string;
  vendorId: string;
  goodsReceiptId?: string;
  invoiceType: InvoiceType;
  invoiceDate: Date;
  dueDate?: Date;
  receivedDate?: Date;
  grossAmount: number;
  vatRate?: number;
  vatAmount?: number;
  withholdingTaxRate?: number;
  withholdingTaxAmount?: number;
  otherDeductions?: number;
  netAmount: number;
  description?: string;
  attachments?: any;
  notes?: string;
}

export interface UpdateAPInvoiceDto extends Partial<CreateAPInvoiceDto> {}

@Injectable()
export class APInvoiceService {
  constructor(
    @InjectRepository(APInvoice)
    private apInvoiceRepository: Repository<APInvoice>,
    @InjectRepository(Contract)
    private contractRepository: Repository<Contract>,
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    @InjectRepository(GoodsReceipt)
    private goodsReceiptRepository: Repository<GoodsReceipt>,
    @InjectRepository(ProjectBudget)
    private projectBudgetRepository: Repository<ProjectBudget>,
  ) {}

  async create(createDto: CreateAPInvoiceDto, createdBy: string): Promise<APInvoice> {
    // Check if invoice number already exists
    const existingInvoice = await this.apInvoiceRepository.findOne({
      where: { invoiceNo: createDto.invoiceNo },
    });

    if (existingInvoice) {
      throw new ConflictException('Invoice number already exists');
    }

    // Validate vendor exists
    const vendor = await this.vendorRepository.findOne({
      where: { id: createDto.vendorId },
    });
    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    // Validate contract if provided
    if (createDto.contractId) {
      const contract = await this.contractRepository.findOne({
        where: { id: createDto.contractId },
        relations: ['project'],
      });
      if (!contract) {
        throw new NotFoundException('Contract not found');
      }

      // Validate that vendor matches contract vendor
      if (contract.vendorId !== createDto.vendorId) {
        throw new BadRequestException('Vendor must match contract vendor');
      }
    }

    // Validate goods receipt if provided
    if (createDto.goodsReceiptId) {
      const goodsReceipt = await this.goodsReceiptRepository.findOne({
        where: { id: createDto.goodsReceiptId },
        relations: ['contract'],
      });
      if (!goodsReceipt) {
        throw new NotFoundException('Goods receipt not found');
      }

      // Check if invoice already exists for this goods receipt
      const existingForGR = await this.apInvoiceRepository.findOne({
        where: { goodsReceiptId: createDto.goodsReceiptId },
      });
      if (existingForGR) {
        throw new ConflictException('Invoice already exists for this goods receipt');
      }
    }

    // Calculate amounts if not provided
    const grossAmount = createDto.grossAmount;
    const vatRate = createDto.vatRate || 0;
    const vatAmount = createDto.vatAmount || (grossAmount * vatRate / 100);
    const withholdingTaxRate = createDto.withholdingTaxRate || 0;
    const withholdingTaxAmount = createDto.withholdingTaxAmount || (grossAmount * withholdingTaxRate / 100);
    const otherDeductions = createDto.otherDeductions || 0;
    const netAmount = grossAmount + vatAmount - withholdingTaxAmount - otherDeductions;

    const invoice = this.apInvoiceRepository.create({
      ...createDto,
      vatRate,
      vatAmount,
      withholdingTaxRate,
      withholdingTaxAmount,
      otherDeductions,
      netAmount,
      status: InvoiceStatus.DRAFT,
      createdBy,
    });

    return this.apInvoiceRepository.save(invoice);
  }

  async findAll(
    page = 1, 
    limit = 10, 
    search?: string, 
    status?: InvoiceStatus,
    vendorId?: string,
    contractId?: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<{
    data: APInvoice[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const query = this.apInvoiceRepository
      .createQueryBuilder('invoice')
      .leftJoinAndSelect('invoice.vendor', 'vendor')
      .leftJoinAndSelect('invoice.contract', 'contract')
      .leftJoinAndSelect('invoice.goodsReceipt', 'goodsReceipt');

    if (search) {
      query.andWhere(
        '(invoice.invoiceNo LIKE :search OR invoice.supplierInvoiceNo LIKE :search OR vendor.name LIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (status) {
      query.andWhere('invoice.status = :status', { status });
    }

    if (vendorId) {
      query.andWhere('invoice.vendorId = :vendorId', { vendorId });
    }

    if (contractId) {
      query.andWhere('invoice.contractId = :contractId', { contractId });
    }

    if (startDate) {
      query.andWhere('invoice.invoiceDate >= :startDate', { startDate });
    }

    if (endDate) {
      query.andWhere('invoice.invoiceDate <= :endDate', { endDate });
    }

    query.orderBy('invoice.createdAt', 'DESC');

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

  async findOne(id: string): Promise<APInvoice> {
    const invoice = await this.apInvoiceRepository.findOne({
      where: { id },
      relations: ['vendor', 'contract', 'goodsReceipt', 'payments'],
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return invoice;
  }

  async update(id: string, updateDto: UpdateAPInvoiceDto, updatedBy: string): Promise<APInvoice> {
    const invoice = await this.findOne(id);

    // Only allow updates if status is draft or submitted
    if (invoice.status !== InvoiceStatus.DRAFT && invoice.status !== InvoiceStatus.SUBMITTED) {
      throw new BadRequestException('Can only update invoices in draft or submitted status');
    }

    // Recalculate amounts if financial data is updated
    if (updateDto.grossAmount || updateDto.vatRate || updateDto.withholdingTaxRate) {
      const grossAmount = updateDto.grossAmount || invoice.grossAmount;
      const vatRate = updateDto.vatRate !== undefined ? updateDto.vatRate : invoice.vatRate;
      const withholdingTaxRate = updateDto.withholdingTaxRate !== undefined ? updateDto.withholdingTaxRate : invoice.withholdingTaxRate;
      
      updateDto.vatAmount = grossAmount * vatRate / 100;
      updateDto.withholdingTaxAmount = grossAmount * withholdingTaxRate / 100;
      updateDto.netAmount = grossAmount + updateDto.vatAmount - updateDto.withholdingTaxAmount - (updateDto.otherDeductions || invoice.otherDeductions);
    }

    Object.assign(invoice, updateDto, { updatedBy });
    return this.apInvoiceRepository.save(invoice);
  }

  async updateStatus(id: string, status: InvoiceStatus, updatedBy: string, notes?: string): Promise<APInvoice> {
    const invoice = await this.findOne(id);

    // Validate status transition
    const validTransitions = this.getValidStatusTransitions(invoice.status);
    if (!validTransitions.includes(status)) {
      throw new BadRequestException(`Invalid status transition from ${invoice.status} to ${status}`);
    }

    // When invoice is verified, update project budget accrued amount
    if (status === InvoiceStatus.VERIFIED && invoice.status !== InvoiceStatus.VERIFIED) {
      await this.updateProjectBudgetOnVerification(invoice);
    }

    const updateData: any = { status, updatedBy };

    switch (status) {
      case InvoiceStatus.VERIFIED:
        updateData.verifiedDate = new Date();
        updateData.verifiedBy = updatedBy;
        if (notes) updateData.verificationNotes = notes;
        break;
      case InvoiceStatus.APPROVED:
        updateData.approvedDate = new Date();
        updateData.approvedBy = updatedBy;
        if (notes) updateData.approvalNotes = notes;
        break;
      case InvoiceStatus.REJECTED:
        if (notes) updateData.rejectionNotes = notes;
        break;
    }

    Object.assign(invoice, updateData);
    await this.apInvoiceRepository.save(invoice);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const invoice = await this.findOne(id);

    // Only allow deletion if status is draft
    if (invoice.status !== InvoiceStatus.DRAFT) {
      throw new BadRequestException('Can only delete invoices in draft status');
    }

    // Check if invoice has payments
    if (invoice.payments && invoice.payments.length > 0) {
      throw new ConflictException('Cannot delete invoice with existing payments');
    }

    await this.apInvoiceRepository.remove(invoice);
  }

  private getValidStatusTransitions(currentStatus: InvoiceStatus): InvoiceStatus[] {
    const transitions: Record<InvoiceStatus, InvoiceStatus[]> = {
      [InvoiceStatus.DRAFT]: [InvoiceStatus.SUBMITTED, InvoiceStatus.CANCELLED],
      [InvoiceStatus.SUBMITTED]: [InvoiceStatus.VERIFIED, InvoiceStatus.REJECTED, InvoiceStatus.DRAFT],
      [InvoiceStatus.VERIFIED]: [InvoiceStatus.APPROVED, InvoiceStatus.REJECTED],
      [InvoiceStatus.APPROVED]: [InvoiceStatus.PAID, InvoiceStatus.PARTIALLY_PAID],
      [InvoiceStatus.PAID]: [],
      [InvoiceStatus.PARTIALLY_PAID]: [InvoiceStatus.PAID],
      [InvoiceStatus.REJECTED]: [InvoiceStatus.DRAFT],
      [InvoiceStatus.CANCELLED]: [],
    };

    return transitions[currentStatus] || [];
  }

  private async updateProjectBudgetOnVerification(invoice: APInvoice): Promise<void> {
    if (!invoice.contractId) return;

    const contract = await this.contractRepository.findOne({
      where: { id: invoice.contractId },
    });

    if (!contract || !contract.purchaseRequestId) return;

    // Get project ID from purchase request
    // For now, use the contract's purchaseRequestId to find project budgets
    // This is a simplified approach - in a full implementation, you'd need to
    // traverse the purchase request to get the project ID
    const projectBudgets = await this.projectBudgetRepository.find({
      where: { projectId: contract.purchaseRequestId }, // Temporary workaround
    });

    if (projectBudgets.length > 0) {
      // For simplicity, add to the first budget head
      const primaryBudget = projectBudgets[0];
      await this.projectBudgetRepository.update(
        { id: primaryBudget.id },
        { accruedAmount: primaryBudget.accruedAmount + invoice.netAmount }
      );
    }
  }

  async getStatusSummary(): Promise<Record<InvoiceStatus, number>> {
    const result = await this.apInvoiceRepository
      .createQueryBuilder('invoice')
      .select('invoice.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('invoice.status')
      .getRawMany();

    const summary: Record<InvoiceStatus, number> = {
      [InvoiceStatus.DRAFT]: 0,
      [InvoiceStatus.SUBMITTED]: 0,
      [InvoiceStatus.VERIFIED]: 0,
      [InvoiceStatus.APPROVED]: 0,
      [InvoiceStatus.PAID]: 0,
      [InvoiceStatus.PARTIALLY_PAID]: 0,
      [InvoiceStatus.REJECTED]: 0,
      [InvoiceStatus.CANCELLED]: 0,
    };

    result.forEach(row => {
      summary[row.status as InvoiceStatus] = parseInt(row.count, 10);
    });

    return summary;
  }

  async getTotalAmountsByStatus(): Promise<Record<InvoiceStatus, number>> {
    const result = await this.apInvoiceRepository
      .createQueryBuilder('invoice')
      .select('invoice.status', 'status')
      .addSelect('SUM(invoice.netAmount)', 'total')
      .groupBy('invoice.status')
      .getRawMany();

    const summary: Record<InvoiceStatus, number> = {
      [InvoiceStatus.DRAFT]: 0,
      [InvoiceStatus.SUBMITTED]: 0,
      [InvoiceStatus.VERIFIED]: 0,
      [InvoiceStatus.APPROVED]: 0,
      [InvoiceStatus.PAID]: 0,
      [InvoiceStatus.PARTIALLY_PAID]: 0,
      [InvoiceStatus.REJECTED]: 0,
      [InvoiceStatus.CANCELLED]: 0,
    };

    result.forEach(row => {
      summary[row.status as InvoiceStatus] = parseFloat(row.total) || 0;
    });

    return summary;
  }

  async findByContract(contractId: string): Promise<APInvoice[]> {
    return this.apInvoiceRepository.find({
      where: { contractId },
      relations: ['vendor'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByVendor(vendorId: string): Promise<APInvoice[]> {
    return this.apInvoiceRepository.find({
      where: { vendorId },
      relations: ['contract'],
      order: { createdAt: 'DESC' },
    });
  }
}
