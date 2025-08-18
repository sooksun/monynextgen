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
import { Plan } from './plan.entity';
import { Kpi } from './kpi.entity';
enum ApprovalStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  LOCKED = 'locked',
}

@Entity('plan_tasks')
@Index(['planId'])
export class PlanTask {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string; // ชื่องาน

  @Column({ type: 'text' })
  description: string; // รายละเอียด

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
  budget: number; // งบประมาณ

  @Column({ length: 36, nullable: true })
  responsiblePerson: string; // ผู้รับผิดชอบ (User ID)

  @Column({ length: 100, nullable: true })
  responsibleUnit: string; // หน่วยงานรับผิดชอบ

  @Column({
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.DRAFT,
  })
  status: ApprovalStatus;

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
  })
  progressPercentage: number; // เปอร์เซ็นต์ความก้าวหน้า

  @Column({ type: 'text', nullable: true })
  progressNote: string; // หมายเหตุความก้าวหน้า

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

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

  @Column({ length: 36 })
  planId: string;

  // Relations
  @ManyToOne(() => Plan, (plan) => plan.tasks)
  @JoinColumn({ name: 'planId' })
  plan: Plan;

  @OneToMany(() => Kpi, (kpi) => kpi.planTask)
  kpis: Kpi[];

  // Computed properties
  get displayName(): string {
    return this.name;
  }

  get isOverdue(): boolean {
    return new Date() > this.endDate && this.progressPercentage < 100;
  }

  get isCompleted(): boolean {
    return this.progressPercentage >= 100;
  }

  get remainingDays(): number {
    const today = new Date();
    const end = new Date(this.endDate);
    const diff = end.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
}