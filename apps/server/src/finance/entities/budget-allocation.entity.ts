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
import { User } from '../../users/entities/user.entity';
import { FiscalYear } from '../../planning/entities/fiscal-year.entity';
import { BudgetHead } from '../../planning/entities/budget-head.entity';
import { Project } from '../../planning/entities/project.entity';

enum AllocationStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  ALLOCATED = 'allocated',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

@Entity('budget_allocations')
@Index(['fiscalYearId'])
@Index(['budgetHeadId'])
@Index(['projectId'])
@Index(['status'])
export class BudgetAllocation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 36 })
  fiscalYearId: string;

  @Column({ length: 36 })
  budgetHeadId: string;

  @Column({ length: 36, nullable: true })
  projectId: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  allocatedAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  committedAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  obligatedAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  accruedAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  paidAmount: number;

  @Column({ 
    type: 'enum', 
    enum: AllocationStatus,
    default: AllocationStatus.DRAFT 
  })
  status: AllocationStatus;

  @Column({ type: 'text', nullable: true })
  purpose: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ length: 36, nullable: true })
  approvedBy: string;

  @Column({ type: 'date', nullable: true })
  approvedDate: Date;

  @Column({ type: 'text', nullable: true })
  approvalNotes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36 })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  updatedBy: string;

  // Relationships
  @ManyToOne(() => FiscalYear)
  @JoinColumn({ name: 'fiscalYearId' })
  fiscalYear: FiscalYear;

  @ManyToOne(() => BudgetHead)
  @JoinColumn({ name: 'budgetHeadId' })
  budgetHead: BudgetHead;

  @ManyToOne(() => Project, { nullable: true })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approvedBy' })
  approver: User;

  // Computed properties
  get availableAmount(): number {
    return this.allocatedAmount - this.committedAmount - this.obligatedAmount - this.accruedAmount;
  }

  get utilizationPercentage(): number {
    if (this.allocatedAmount === 0) return 0;
    return ((this.committedAmount + this.obligatedAmount + this.accruedAmount + this.paidAmount) / this.allocatedAmount) * 100;
  }

  get remainingAmount(): number {
    return this.allocatedAmount - this.paidAmount;
  }

  get isOverBudget(): boolean {
    return (this.committedAmount + this.obligatedAmount + this.accruedAmount + this.paidAmount) > this.allocatedAmount;
  }
}
