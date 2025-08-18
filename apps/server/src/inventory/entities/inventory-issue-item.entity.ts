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
import { InventoryIssueRequest } from './inventory-issue-request.entity';
import { InventoryItem } from './inventory-item.entity';
import { InventoryLot } from './inventory-lot.entity';

@Entity('inventory_issue_items')
@Index(['issueRequestId'])
@Index(['itemId'])
export class InventoryIssueItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 36 })
  issueRequestId: string;

  @Column({ type: 'int' })
  lineNumber: number;

  @Column({ length: 36 })
  itemId: string;

  @Column({ length: 36, nullable: true })
  lotId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  requestedQuantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  approvedQuantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  issuedQuantity: number;

  @Column({ length: 20 })
  unit: string;

  @Column({ type: 'text', nullable: true })
  purpose: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', nullable: true })
  approvalNotes: string;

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
  @ManyToOne(() => InventoryIssueRequest, request => request.items)
  @JoinColumn({ name: 'issueRequestId' })
  issueRequest: InventoryIssueRequest;

  @ManyToOne(() => InventoryItem)
  @JoinColumn({ name: 'itemId' })
  item: InventoryItem;

  @ManyToOne(() => InventoryLot, { nullable: true })
  @JoinColumn({ name: 'lotId' })
  lot: InventoryLot;

  // Computed properties
  get pendingQuantity(): number {
    return this.approvedQuantity - this.issuedQuantity;
  }

  get isFullyIssued(): boolean {
    return this.issuedQuantity >= this.approvedQuantity;
  }
}
