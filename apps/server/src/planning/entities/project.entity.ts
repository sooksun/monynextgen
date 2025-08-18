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
import { FiscalYear } from './fiscal-year.entity';
import { Plan } from './plan.entity';
import { ProjectBudget } from './project-budget.entity';
import { PurchaseRequest } from '../../procurement/entities/purchase-request.entity';
export enum ApprovalStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  LOCKED = 'locked',
}

export enum BudgetStatus {
  PLANNED = 'planned',
  COMMITTED = 'committed',
  OBLIGATED = 'obligated',
  ACCRUED = 'accrued',
  PAID = 'paid',
}

@Entity('projects')
@Index(['fiscalYearId'])
@Index(['planId'])
@Index(['code'], { unique: true })
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  code: string; // รหัสโครงการ

  @Column({ length: 255 })
  name: string; // ชื่อโครงการ

  @Column({ type: 'text' })
  description: string; // รายละเอียด

  @Column({ type: 'text', nullable: true })
  objective: string; // วัตถุประสงค์

  @Column({ type: 'json', nullable: true })
  expectedOutcomes: string[]; // ผลที่คาดหวัง

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  endDate: Date;

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  totalBudget: number; // งบประมาณรวม

  @Column({ length: 36, nullable: true })
  projectManager: string; // ผู้จัดการโครงการ (User ID)

  @Column({ length: 100, nullable: true })
  department: string; // หน่วยงาน

  @Column({
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.DRAFT,
  })
  approvalStatus: ApprovalStatus;

  @Column({
    type: 'enum',
    enum: BudgetStatus,
    default: BudgetStatus.PLANNED,
  })
  budgetStatus: BudgetStatus;

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
  })
  progressPercentage: number; // เปอร์เซ็นต์ความก้าวหน้า

  @Column({ type: 'text', nullable: true })
  progressNote: string; // หมายเหตุความก้าวหน้า

  @Column({ type: 'json', nullable: true })
  attachments: string[]; // ไฟล์แนบ

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36, nullable: true })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  updatedBy: string;

  @Column({ length: 36, nullable: true })
  approvedBy: string;

  @Column({ type: 'datetime', nullable: true })
  approvedAt: Date;

  @Column({ length: 36 })
  fiscalYearId: string;

  @Column({ length: 36 })
  planId: string;

  // Relations
  @ManyToOne(() => FiscalYear, (fiscalYear) => fiscalYear.projects)
  @JoinColumn({ name: 'fiscalYearId' })
  fiscalYear: FiscalYear;

  @ManyToOne(() => Plan, (plan) => plan.projects)
  @JoinColumn({ name: 'planId' })
  plan: Plan;

  @OneToMany(() => ProjectBudget, (projectBudget) => projectBudget.project)
  budgetAllocations: ProjectBudget[];

  @OneToMany(() => PurchaseRequest, pr => pr.project)
  purchaseRequests: PurchaseRequest[];

  // Computed properties
  get displayName(): string {
    return `${this.code} - ${this.name}`;
  }

  get isApproved(): boolean {
    return this.approvalStatus === ApprovalStatus.APPROVED;
  }

  get isOverdue(): boolean {
    return new Date() > this.endDate && this.progressPercentage < 100;
  }

  get isCompleted(): boolean {
    return this.progressPercentage >= 100;
  }

  get duration(): number {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }

  get remainingDays(): number {
    const today = new Date();
    const end = new Date(this.endDate);
    const diff = end.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
}