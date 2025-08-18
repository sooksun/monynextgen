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
import { InventoryAdjustment } from './inventory-adjustment.entity';
import { InventoryItem } from './inventory-item.entity';
import { InventoryLot } from './inventory-lot.entity';

@Entity('inventory_adjustment_items')
@Index(['adjustmentId'])
@Index(['itemId'])
export class InventoryAdjustmentItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 36 })
  adjustmentId: string;

  @Column({ type: 'int' })
  lineNumber: number;

  @Column({ length: 36 })
  itemId: string;

  @Column({ length: 36, nullable: true })
  lotId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  systemQuantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  physicalQuantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  adjustmentQuantity: number;

  @Column({ length: 20 })
  unit: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  unitCost: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  adjustmentValue: number;

  @Column({ type: 'text', nullable: true })
  reason: string;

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
  @ManyToOne(() => InventoryAdjustment, adjustment => adjustment.items)
  @JoinColumn({ name: 'adjustmentId' })
  adjustment: InventoryAdjustment;

  @ManyToOne(() => InventoryItem)
  @JoinColumn({ name: 'itemId' })
  item: InventoryItem;

  @ManyToOne(() => InventoryLot, { nullable: true })
  @JoinColumn({ name: 'lotId' })
  lot: InventoryLot;

  // Computed properties
  get isIncrease(): boolean {
    return this.adjustmentQuantity > 0;
  }

  get isDecrease(): boolean {
    return this.adjustmentQuantity < 0;
  }

  get variancePercentage(): number {
    if (this.systemQuantity === 0) return 0;
    return Math.abs(this.adjustmentQuantity / this.systemQuantity) * 100;
  }
}
