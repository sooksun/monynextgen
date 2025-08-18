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
import { InventoryItem } from './inventory-item.entity';
import { InventoryLot } from './inventory-lot.entity';
import { User } from '../../users/entities/user.entity';

enum TransactionType {
  RECEIVE = 'receive',
  ISSUE = 'issue',
  ADJUST = 'adjust',
  TRANSFER = 'transfer',
  RETURN = 'return',
  LOSS = 'loss',
  DAMAGE = 'damage',
}

enum TransactionStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('inventory_transactions')
@Index(['itemId'])
@Index(['lotId'])
@Index(['transactionType'])
@Index(['transactionDate'])
@Index(['status'])
@Index(['referenceType', 'referenceId'])
export class InventoryTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  transactionNumber: string;

  @Column({ length: 36 })
  itemId: string;

  @Column({ length: 36, nullable: true })
  lotId: string;

  @Column({ 
    type: 'enum', 
    enum: TransactionType 
  })
  transactionType: TransactionType;

  @Column({ type: 'date' })
  transactionDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  quantity: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  unitCost: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  totalCost: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  balanceQuantity: number;

  @Column({ 
    type: 'enum', 
    enum: TransactionStatus,
    default: TransactionStatus.COMPLETED 
  })
  status: TransactionStatus;

  @Column({ length: 50, nullable: true })
  referenceType: string;

  @Column({ length: 36, nullable: true })
  referenceId: string;

  @Column({ length: 100, nullable: true })
  referenceNumber: string;

  @Column({ length: 100, nullable: true })
  fromLocation: string;

  @Column({ length: 100, nullable: true })
  toLocation: string;

  @Column({ length: 100, nullable: true })
  issuedTo: string;

  @Column({ length: 100, nullable: true })
  department: string;

  @Column({ length: 100, nullable: true })
  costCenter: string;

  @Column({ type: 'text', nullable: true })
  reason: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'json', nullable: true })
  additionalData: object;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36 })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  approvedBy: string;

  @Column({ type: 'date', nullable: true })
  approvedDate: Date;

  // Relationships
  @ManyToOne(() => InventoryItem, item => item.transactions)
  @JoinColumn({ name: 'itemId' })
  item: InventoryItem;

  @ManyToOne(() => InventoryLot, lot => lot.transactions, { nullable: true })
  @JoinColumn({ name: 'lotId' })
  lot: InventoryLot;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approvedBy' })
  approver: User;
}
