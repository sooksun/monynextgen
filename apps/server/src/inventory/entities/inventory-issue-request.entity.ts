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
import { User } from '../../users/entities/user.entity';
import { InventoryIssueItem } from './inventory-issue-item.entity';

enum IssueRequestStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  PARTIALLY_ISSUED = 'partially_issued',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

enum IssueUrgency {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

@Entity('inventory_issue_requests')
@Index(['requestNumber'], { unique: true })
@Index(['status'])
@Index(['requestedBy'])
@Index(['requestDate'])
export class InventoryIssueRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  requestNumber: string;

  @Column({ type: 'date' })
  requestDate: Date;

  @Column({ type: 'date', nullable: true })
  requiredDate: Date;

  @Column({ length: 100 })
  department: string;

  @Column({ length: 100, nullable: true })
  costCenter: string;

  @Column({ length: 255 })
  purpose: string;

  @Column({ 
    type: 'enum', 
    enum: IssueRequestStatus,
    default: IssueRequestStatus.DRAFT 
  })
  status: IssueRequestStatus;

  @Column({ 
    type: 'enum', 
    enum: IssueUrgency,
    default: IssueUrgency.NORMAL 
  })
  urgency: IssueUrgency;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ length: 36 })
  requestedBy: string;

  @Column({ length: 36, nullable: true })
  approvedBy: string;

  @Column({ type: 'date', nullable: true })
  approvedDate: Date;

  @Column({ type: 'text', nullable: true })
  approvalNotes: string;

  @Column({ length: 36, nullable: true })
  issuedBy: string;

  @Column({ type: 'date', nullable: true })
  issuedDate: Date;

  @Column({ type: 'text', nullable: true })
  issueNotes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36, nullable: true })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  updatedBy: string;

  // Relationships
  @ManyToOne(() => User)
  @JoinColumn({ name: 'requestedBy' })
  requester: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approvedBy' })
  approver: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'issuedBy' })
  issuer: User;

  @OneToMany(() => InventoryIssueItem, item => item.issueRequest)
  items: InventoryIssueItem[];
}
