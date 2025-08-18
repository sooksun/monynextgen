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
import { Project } from '../../planning/entities/project.entity';
import { User } from '../../users/entities/user.entity';
import { Vendor } from './vendor.entity';
import { ProcurementMethod } from './procurement-method.entity';
import { PRItem } from './pr-item.entity';
import { Contract } from './contract.entity';

enum PRStatus {
  DRAFT = 'draft',
  BUDGET_CHECK = 'budget_check',
  PLANNING_APPROVED = 'planning_approved',
  PROCUREMENT_PROCESSING = 'procurement_processing',
  AWARDED = 'awarded',
  CLOSED = 'closed',
  CANCELLED = 'cancelled',
}

enum PRUrgency {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

@Entity('purchase_requests')
@Index(['prNo'], { unique: true })
@Index(['projectId'])
@Index(['status'])
@Index(['createdBy'])
export class PurchaseRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  prNo: string;

  @Column({ length: 36 })
  projectId: string;

  @Column({ length: 36 })
  procurementMethodId: string;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text' })
  purpose: string;

  @Column({ type: 'text', nullable: true })
  specifications: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  totalRequest: number;

  @Column({ 
    type: 'enum', 
    enum: PRStatus,
    default: PRStatus.DRAFT 
  })
  status: PRStatus;

  @Column({ 
    type: 'enum', 
    enum: PRUrgency,
    default: PRUrgency.NORMAL 
  })
  urgency: PRUrgency;

  @Column({ type: 'date', nullable: true })
  requiredDate: Date;

  @Column({ type: 'date', nullable: true })
  budgetCheckDate: Date;

  @Column({ type: 'date', nullable: true })
  planningApprovedDate: Date;

  @Column({ type: 'date', nullable: true })
  procurementStartDate: Date;

  @Column({ length: 36, nullable: true })
  budgetCheckBy: string;

  @Column({ length: 36, nullable: true })
  planningApprovedBy: string;

  @Column({ type: 'text', nullable: true })
  budgetCheckNotes: string;

  @Column({ type: 'text', nullable: true })
  planningApprovalNotes: string;

  @Column({ type: 'text', nullable: true })
  procurementNotes: string;

  @Column({ length: 36, nullable: true })
  selectedVendorId: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  awardedAmount: number;

  @Column({ type: 'date', nullable: true })
  awardedDate: Date;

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
  @ManyToOne(() => Project, project => project.purchaseRequests)
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @ManyToOne(() => ProcurementMethod, method => method.purchaseRequests)
  @JoinColumn({ name: 'procurementMethodId' })
  procurementMethod: ProcurementMethod;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'budgetCheckBy' })
  budgetChecker: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'planningApprovedBy' })
  planningApprover: User;

  @ManyToOne(() => Vendor, { nullable: true })
  @JoinColumn({ name: 'selectedVendorId' })
  selectedVendor: Vendor;

  @OneToMany(() => PRItem, item => item.purchaseRequest)
  items: PRItem[];

  @OneToMany(() => Contract, contract => contract.purchaseRequest)
  contracts: Contract[];
}
