import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { BudgetHead } from './budget-head.entity';
import { Enrollment } from './enrollment.entity';
import { BudgetEstimate } from './budget-estimate.entity';
import { Policy } from './policy.entity';
import { Project } from './project.entity';
enum ApprovalStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  LOCKED = 'locked',
}

@Entity('fiscal_years')
@Index(['year'], { unique: true })
export class FiscalYear {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'year' })
  year: number; // e.g., 2567 (Buddhist Era)

  @Column({ length: 100 })
  name: string; // e.g., "ปีงบประมาณ พ.ศ. 2567"

  @Column({ type: 'date' })
  startDate: Date; // e.g., 2023-10-01

  @Column({ type: 'date' })
  endDate: Date; // e.g., 2024-09-30

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  carryOverAmount: number; // ยอดยกมาจากปีก่อน

  @Column({
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.DRAFT,
  })
  status: ApprovalStatus;

  @Column({ default: false })
  isLocked: boolean; // ล็อคไม่ให้แก้ไขเมื่อเสร็จสิ้น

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

  // Relations
  @OneToMany(() => BudgetHead, (budgetHead) => budgetHead.fiscalYear)
  budgetHeads: BudgetHead[];

  @OneToMany(() => Enrollment, (enrollment) => enrollment.fiscalYear)
  enrollments: Enrollment[];

  @OneToMany(() => BudgetEstimate, (budgetEstimate) => budgetEstimate.fiscalYear)
  budgetEstimates: BudgetEstimate[];

  @OneToMany(() => Policy, (policy) => policy.fiscalYear)
  policies: Policy[];

  @OneToMany(() => Project, (project) => project.fiscalYear)
  projects: Project[];

  // Computed properties
  get displayName(): string {
    return this.name;
  }

  get isCurrent(): boolean {
    const now = new Date();
    return now >= this.startDate && now <= this.endDate;
  }
}