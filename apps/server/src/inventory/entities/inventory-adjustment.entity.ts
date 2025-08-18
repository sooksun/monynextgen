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
import { InventoryAdjustmentItem } from './inventory-adjustment-item.entity';

enum AdjustmentType {
  PHYSICAL_COUNT = 'physical_count',
  DAMAGE = 'damage',
  LOSS = 'loss',
  FOUND = 'found',
  EXPIRY = 'expiry',
  WRITE_OFF = 'write_off',
  OTHER = 'other',
}

enum AdjustmentStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  PROCESSED = 'processed',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

@Entity('inventory_adjustments')
@Index(['adjustmentNumber'], { unique: true })
@Index(['adjustmentType'])
@Index(['status'])
@Index(['adjustmentDate'])
export class InventoryAdjustment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  adjustmentNumber: string;

  @Column({ type: 'date' })
  adjustmentDate: Date;

  @Column({ 
    type: 'enum', 
    enum: AdjustmentType 
  })
  adjustmentType: AdjustmentType;

  @Column({ 
    type: 'enum', 
    enum: AdjustmentStatus,
    default: AdjustmentStatus.DRAFT 
  })
  status: AdjustmentStatus;

  @Column({ type: 'text' })
  reason: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalAdjustmentValue: number;

  @Column({ length: 36 })
  preparedBy: string;

  @Column({ length: 36, nullable: true })
  approvedBy: string;

  @Column({ type: 'date', nullable: true })
  approvedDate: Date;

  @Column({ type: 'text', nullable: true })
  approvalNotes: string;

  @Column({ length: 36, nullable: true })
  processedBy: string;

  @Column({ type: 'date', nullable: true })
  processedDate: Date;

  @Column({ type: 'json', nullable: true })
  attachments: object;

  @Column({ type: 'text', nullable: true })
  notes: string;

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
  @JoinColumn({ name: 'preparedBy' })
  preparer: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approvedBy' })
  approver: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'processedBy' })
  processor: User;

  @OneToMany(() => InventoryAdjustmentItem, item => item.adjustment)
  items: InventoryAdjustmentItem[];
}
