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
import { Project } from './project.entity';
import { BudgetHead } from './budget-head.entity';
export enum BudgetStatus {
  PLANNED = 'planned',
  COMMITTED = 'committed',
  OBLIGATED = 'obligated',
  ACCRUED = 'accrued',
  PAID = 'paid',
}

@Entity('project_budgets')
@Index(['projectId', 'budgetHeadId'], { unique: true })
export class ProjectBudget {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  plannedAmount: number; // วงเงินที่วางแผน

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  committedAmount: number; // วงเงินที่กันไว้

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  obligatedAmount: number; // วงเงินที่มีนิติสัมพันธ์

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  accruedAmount: number; // วงเงินค้างจ่าย

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  paidAmount: number; // วงเงินที่จ่ายแล้ว

  @Column({
    type: 'enum',
    enum: BudgetStatus,
    default: BudgetStatus.PLANNED,
  })
  status: BudgetStatus;

  @Column({ length: 500, nullable: true })
  remarks: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36, nullable: true })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  updatedBy: string;

  @Column({ length: 36 })
  projectId: string;

  @Column({ length: 36 })
  budgetHeadId: string;

  // Relations
  @ManyToOne(() => Project, (project) => project.budgetAllocations)
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @ManyToOne(() => BudgetHead, (budgetHead) => budgetHead.projectBudgets)
  @JoinColumn({ name: 'budgetHeadId' })
  budgetHead: BudgetHead;

  // Computed properties
  get availableAmount(): number {
    return this.plannedAmount - this.committedAmount;
  }

  get utilizationPercentage(): number {
    if (this.plannedAmount === 0) return 0;
    return (this.paidAmount / this.plannedAmount) * 100;
  }

  get pendingAmount(): number {
    return this.obligatedAmount - this.paidAmount;
  }

  get displayName(): string {
    return `${this.project?.displayName} - ${this.budgetHead?.displayName}`;
  }
}