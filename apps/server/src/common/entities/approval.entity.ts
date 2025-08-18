import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
enum ApprovalStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  LOCKED = 'locked',
}

@Entity('approvals')
@Index(['module', 'recordId'])
@Index(['approverId'])
@Index(['status'])
export class Approval {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  module: string; // planning, procurement, finance, etc.

  @Column({ length: 36 })
  recordId: string; // ID ของเอกสารที่ต้องอนุมัติ

  @Column({ length: 100, nullable: true })
  recordType: string; // project, pr, po, invoice, payment

  @Column({ type: 'int' })
  step: number; // ขั้นตอนการอนุมัติ (1, 2, 3, ...)

  @Column({ length: 100, nullable: true })
  stepName: string; // ชื่อขั้นตอน เช่น "หัวหน้าฝ่าย", "ผู้อำนวยการ"

  @Column({ length: 36 })
  approverId: string; // ผู้อนุมัติ

  @Column({
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.SUBMITTED,
  })
  status: ApprovalStatus;

  @Column({ type: 'text', nullable: true })
  comments: string; // ความเห็น/หมายเหตุ

  @Column({ type: 'json', nullable: true })
  metadata: any; // ข้อมูลเพิ่มเติม

  @Column({ type: 'datetime', nullable: true })
  actedAt: Date; // วันที่อนุมัติ/ปฏิเสธ

  @Column({ type: 'datetime', nullable: true })
  dueDate: Date; // วันที่ครบกำหนดอนุมัติ

  @Column({ default: false })
  isRequired: boolean; // บังคับอนุมัติหรือไม่

  @Column({ default: false })
  canDelegate: boolean; // สามารถมอบหมายได้หรือไม่

  @Column({ length: 36, nullable: true })
  delegatedTo: string; // มอบหมายให้ใคร

  @Column({ type: 'datetime', nullable: true })
  delegatedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ length: 36, nullable: true })
  createdBy: string;

  // Relations
  @ManyToOne(() => User)
  @JoinColumn({ name: 'approverId' })
  approver: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'delegatedTo' })
  delegateUser: User;

  // Computed properties
  get isPending(): boolean {
    return this.status === ApprovalStatus.SUBMITTED || this.status === ApprovalStatus.IN_REVIEW;
  }

  get isApproved(): boolean {
    return this.status === ApprovalStatus.APPROVED;
  }

  get isRejected(): boolean {
    return this.status === ApprovalStatus.REJECTED;
  }

  get isOverdue(): boolean {
    if (!this.dueDate || this.actedAt) return false;
    return new Date() > this.dueDate;
  }

  get displayName(): string {
    return `${this.stepName || `Step ${this.step}`} - ${this.recordType}`;
  }
}