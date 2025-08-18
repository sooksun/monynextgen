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
import { PolicyGoal } from './policy-goal.entity';
import { Plan } from './plan.entity';
enum ApprovalStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  LOCKED = 'locked',
}

@Entity('policies')
@Index(['fiscalYearId'])
export class Policy {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  title: string; // ชื่อนโยบาย

  @Column({ type: 'text' })
  description: string; // รายละเอียดนโยบาย

  @Column({ type: 'text', nullable: true })
  vision: string; // วิสัยทัศน์

  @Column({ type: 'text', nullable: true })
  mission: string; // พันธกิจ

  @Column({ type: 'json', nullable: true })
  strategies: string[]; // ยุทธศาสตร์

  @Column({
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.DRAFT,
  })
  status: ApprovalStatus;

  @Column({ type: 'date', nullable: true })
  approvedDate: Date;

  @Column({ type: 'int', default: 0 })
  version: number; // เวอร์ชันของนโยบาย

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

  @Column({ length: 36 })
  fiscalYearId: string;

  // Relations
  @ManyToOne(() => FiscalYear, (fiscalYear) => fiscalYear.policies)
  @JoinColumn({ name: 'fiscalYearId' })
  fiscalYear: FiscalYear;

  @OneToMany(() => PolicyGoal, (policyGoal) => policyGoal.policy)
  goals: PolicyGoal[];

  @OneToMany(() => Plan, (plan) => plan.policy)
  plans: Plan[];

  // Computed properties
  get displayName(): string {
    return `${this.title} (v${this.version})`;
  }

  get isApproved(): boolean {
    return this.status === ApprovalStatus.APPROVED;
  }
}