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
import { InventoryItem } from './inventory-item.entity';
import { InventoryTransaction } from './inventory-transaction.entity';

enum LotStatus {
  ACTIVE = 'active',
  DEPLETED = 'depleted',
  EXPIRED = 'expired',
  QUARANTINED = 'quarantined',
}

@Entity('inventory_lots')
@Index(['itemId'])
@Index(['batchNumber'])
@Index(['status'])
@Index(['expiryDate'])
export class InventoryLot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 36 })
  itemId: string;

  @Column({ length: 50 })
  lotNumber: string;

  @Column({ length: 50, nullable: true })
  batchNumber: string;

  @Column({ type: 'date', nullable: true })
  manufactureDate: Date;

  @Column({ type: 'date', nullable: true })
  expiryDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  quantityReceived: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  quantityOnHand: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  quantityReserved: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  quantityIssued: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  quantityAdjusted: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  unitCost: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  totalCost: number;

  @Column({ 
    type: 'enum', 
    enum: LotStatus,
    default: LotStatus.ACTIVE 
  })
  status: LotStatus;

  @Column({ length: 36, nullable: true })
  goodsReceiptId: string;

  @Column({ length: 36, nullable: true })
  goodsReceiptItemId: string;

  @Column({ length: 100, nullable: true })
  supplierName: string;

  @Column({ length: 50, nullable: true })
  supplierLotNumber: string;

  @Column({ length: 100, nullable: true })
  location: string;

  @Column({ type: 'json', nullable: true })
  qualityTestResults: object;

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
  @ManyToOne(() => InventoryItem, item => item.lots)
  @JoinColumn({ name: 'itemId' })
  item: InventoryItem;

  @OneToMany(() => InventoryTransaction, txn => txn.lot)
  transactions: InventoryTransaction[];

  // Computed properties
  get availableQuantity(): number {
    return this.quantityOnHand - this.quantityReserved;
  }

  get isExpired(): boolean {
    if (!this.expiryDate) return false;
    return new Date() > this.expiryDate;
  }

  get isExpiringSoon(): boolean {
    if (!this.expiryDate) return false;
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return this.expiryDate <= thirtyDaysFromNow;
  }
}
