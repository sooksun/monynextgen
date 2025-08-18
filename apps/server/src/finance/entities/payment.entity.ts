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
import { User } from '../../users/entities/user.entity';

enum PaymentMethod {
  CHEQUE = 'cheque',
  TRANSFER = 'transfer',
  CASH = 'cash',
  DRAFT = 'draft',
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

@Entity('payments')
@Index(['paymentNo'], { unique: true })
@Index(['chequeNo'], { unique: true, where: 'chequeNo IS NOT NULL' })
@Index(['invoiceId'])
@Index(['status'])
@Index(['paymentDate'])
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  paymentNo: string;

  @Column({ length: 36 })
  invoiceId: string;

  @Column({ type: 'date' })
  paymentDate: Date;

  @Column({ 
    type: 'enum', 
    enum: PaymentMethod,
    default: PaymentMethod.CHEQUE 
  })
  paymentMethod: PaymentMethod;

  @Column({ length: 20, nullable: true, unique: true })
  chequeNo: string;

  @Column({ type: 'date', nullable: true })
  chequeDate: Date;

  @Column({ length: 100, nullable: true })
  bankAccount: string;

  @Column({ length: 100, nullable: true })
  bankName: string;

  @Column({ length: 50, nullable: true })
  transferReference: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  withholdingTax: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  otherDeductions: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  netAmount: number;

  @Column({ 
    type: 'enum', 
    enum: PaymentStatus,
    default: PaymentStatus.DRAFT 
  })
  status: PaymentStatus;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ length: 36, nullable: true })
  approvedBy: string;

  @Column({ type: 'date', nullable: true })
  approvedDate: Date;

  @Column({ type: 'text', nullable: true })
  approvalNotes: string;

  @Column({ length: 36, nullable: true })
  processedBy: string;

  @Column({ type: 'date', nullable: true })
  processedDate: Date;

  @Column({ length: 36, nullable: true })
  postedBy: string;

  @Column({ type: 'date', nullable: true })
  postedDate: Date;

  @Column({ type: 'text', nullable: true })
  postingNotes: string;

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
  @ManyToOne(() => APInvoice, invoice => invoice.payments)
  @JoinColumn({ name: 'invoiceId' })
  invoice: APInvoice;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approvedBy' })
  approver: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'processedBy' })
  processor: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'postedBy' })
  poster: User;
}
