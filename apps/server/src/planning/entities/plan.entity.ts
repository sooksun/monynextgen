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
import { Policy } from './policy.entity';
import { PlanTask } from './plan-task.entity';
import { Project } from './project.entity';
enum ApprovalStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  LOCKED = 'locked',
}

@Entity('plans')
@Index(['policyId'])
export class Plan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string; // ชื่อแผนงาน

  @Column({ type: 'text' })
  description: string; // รายละเอียด

  @Column({ type: 'text', nullable: true })
  objective: string; // วัตถุประสงค์

  @Column({ type: 'json', nullable: true })
  expectedOutcomes: string[]; // ผลที่คาดหวัง

  @Column({ type: 'date' })
  startDate: Date; // วันที่เริ่มต้น

  @Column({ type: 'date' })
  endDate: Date; // วันที่สิ้นสุด

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  totalBudget: number; // งบประมาณรวม

  @Column({
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.DRAFT,
  })
  status: ApprovalStatus;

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

  @Column({ length: 36, nullable: true })
  approvedBy: string;

  @Column({ type: 'datetime', nullable: true })
  approvedAt: Date;

  @Column({ length: 36 })
  policyId: string;

  // Relations
  @ManyToOne(() => Policy, (policy) => policy.plans)
  @JoinColumn({ name: 'policyId' })
  policy: Policy;

  @OneToMany(() => PlanTask, (planTask) => planTask.plan)
  tasks: PlanTask[];

  @OneToMany(() => Project, (project) => project.plan)
  projects: Project[];

  // Computed properties
  get displayName(): string {
    return this.name;
  }

  get duration(): number {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }

  get isOverdue(): boolean {
    return new Date() > this.endDate && this.status !== ApprovalStatus.APPROVED;
  }
}