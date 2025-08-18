import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { APInvoice } from './ap-invoice.entity';
import { Payment } from './payment.entity';
import { Project } from '../../planning/entities/project.entity';

enum RegisterType {
  BUDGET_FUND = 'budget_fund',
  NON_BUDGET_FUND = 'non_budget_fund',
  DEPOSIT_FUND = 'deposit_fund',
  DOCUMENTS_CASH = 'documents_cash',
  REVENUE_REMITTANCE = 'revenue_remittance',
}

enum MoneyType {
  CASH = 'cash',
  CHEQUE = 'cheque',
  TRANSFER = 'transfer',
  DEPOSIT = 'deposit',
  OTHER = 'other',
}

enum DocumentType {
  RECEIPT = 'receipt',
  PAYMENT_VOUCHER = 'payment_voucher',
  JOURNAL_VOUCHER = 'journal_voucher',
  DEPOSIT_SLIP = 'deposit_slip',
  WITHDRAWAL_SLIP = 'withdrawal_slip',
  REFUND_VOUCHER = 'refund_voucher',
  OTHER = 'other',
}

@Entity('money_registers')
@Index(['registerType', 'transactionDate'])
@Index(['transactionDate'])
@Index(['documentType', 'documentNo'])
export class MoneyRegister {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ 
    type: 'enum', 
    enum: RegisterType 
  })
  registerType: RegisterType;

  @Column({ type: 'date' })
  transactionDate: Date;

  @Column({ 
    type: 'enum', 
    enum: MoneyType,
    default: MoneyType.CASH 
  })
  moneyType: MoneyType;

  @Column({ type: 'text' })
  description: string;

  @Column({ 
    type: 'enum', 
    enum: DocumentType 
  })
  documentType: DocumentType;

  @Column({ length: 50 })
  documentNo: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  income: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  expense: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  balance: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  runningBalance: number;

  @Column({ length: 50, nullable: true })
  depositReference: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  refundAmount: number;

  @Column({ length: 50, nullable: true })
  refundReference: string;

  @Column({ length: 36, nullable: true })
  relatedInvoiceId: string;

  @Column({ length: 36, nullable: true })
  relatedPaymentId: string;

  @Column({ length: 36, nullable: true })
  relatedProjectId: string;

  @Column({ length: 100, nullable: true })
  costCenter: string;

  @Column({ length: 100, nullable: true })
  accountCode: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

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
  @ManyToOne(() => APInvoice, { nullable: true })
  @JoinColumn({ name: 'apInvoiceId' })
  apInvoice: APInvoice;

  @ManyToOne(() => Payment, { nullable: true })
  @JoinColumn({ name: 'paymentId' })
  payment: Payment;

  @ManyToOne(() => Project, { nullable: true })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  // Computed properties
  get isIncome(): boolean {
    return this.income > 0;
  }

  get isExpense(): boolean {
    return this.expense > 0;
  }

  get netAmount(): number {
    return this.income - this.expense;
  }
}
