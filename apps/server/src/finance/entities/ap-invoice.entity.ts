import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Contract } from '../../procurement/entities/contract.entity';
import { Vendor } from '../../procurement/entities/vendor.entity';
import { GoodsReceipt } from '../../procurement/entities/goods-receipt.entity';
import { Payment } from './payment.entity';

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

enum InvoiceType {
  GOODS = 'goods',
  SERVICES = 'services',
  UTILITIES = 'utilities',
  OTHER = 'other',
}

@Entity('ap_invoices')
@Index(['invoiceNo'], { unique: true })
@Index(['contractId'])
@Index(['vendorId'])
@Index(['status'])
@Index(['invoiceDate'])
export class APInvoice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  invoiceNo: string;

  @Column({ length: 50, nullable: true })
  supplierInvoiceNo: string;

  @Column({ length: 36, nullable: true })
  contractId: string;

  @Column({ length: 36 })
  vendorId: string;

  @Column({ length: 36, nullable: true })
  goodsReceiptId: string;

  @Column({ 
    type: 'enum', 
    enum: InvoiceType,
    default: InvoiceType.GOODS 
  })
  invoiceType: InvoiceType;

  @Column({ type: 'date' })
  invoiceDate: Date;

  @Column({ type: 'date', nullable: true })
  dueDate: Date;

  @Column({ type: 'date', nullable: true })
  receivedDate: Date;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  grossAmount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  vatRate: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  vatAmount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  withholdingTaxRate: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  withholdingTaxAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  otherDeductions: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  netAmount: number;

  @Column({ 
    type: 'enum', 
    enum: InvoiceStatus,
    default: InvoiceStatus.DRAFT 
  })
  status: InvoiceStatus;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ length: 36, nullable: true })
  verifiedBy: string;

  @Column({ type: 'date', nullable: true })
  verifiedDate: Date;

  @Column({ type: 'text', nullable: true })
  verificationNotes: string;

  @Column({ length: 36, nullable: true })
  approvedBy: string;

  @Column({ type: 'date', nullable: true })
  approvedDate: Date;

  @Column({ type: 'text', nullable: true })
  approvalNotes: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  paidAmount: number;

  @Column({ type: 'json', nullable: true })
  attachments: object;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36 })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  updatedBy: string;

  // Relationships
  @ManyToOne(() => Contract, { nullable: true })
  @JoinColumn({ name: 'contractId' })
  contract: Contract;

  @ManyToOne(() => Vendor)
  @JoinColumn({ name: 'vendorId' })
  vendor: Vendor;

  @ManyToOne(() => GoodsReceipt, { nullable: true })
  @JoinColumn({ name: 'goodsReceiptId' })
  goodsReceipt: GoodsReceipt;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'verifiedBy' })
  verifier: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approvedBy' })
  approver: User;

  @OneToMany(() => Payment, payment => payment.invoice)
  payments: Payment[];

  // Computed properties
  get remainingAmount(): number {
    return this.netAmount - this.paidAmount;
  }

  get isFullyPaid(): boolean {
    return this.paidAmount >= this.netAmount;
  }

  get isOverdue(): boolean {
    if (!this.dueDate || this.status === InvoiceStatus.PAID) return false;
    return new Date() > this.dueDate;
  }
}
