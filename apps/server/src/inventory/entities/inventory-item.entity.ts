import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { InventoryLot } from './inventory-lot.entity';
import { InventoryTransaction } from './inventory-transaction.entity';

enum ItemCategory {
  OFFICE_SUPPLIES = 'office_supplies',
  TEACHING_MATERIALS = 'teaching_materials',
  COMPUTER_EQUIPMENT = 'computer_equipment',
  FURNITURE = 'furniture',
  CLEANING_SUPPLIES = 'cleaning_supplies',
  MAINTENANCE_SUPPLIES = 'maintenance_supplies',
  LABORATORY_EQUIPMENT = 'laboratory_equipment',
  BOOKS_PUBLICATIONS = 'books_publications',
  OTHER = 'other',
}

enum ItemStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DISCONTINUED = 'discontinued',
}

@Entity('inventory_items')
@Index(['code'], { unique: true })
@Index(['category'])
@Index(['status'])
export class InventoryItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  code: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ 
    type: 'enum', 
    enum: ItemCategory,
    default: ItemCategory.OTHER 
  })
  category: ItemCategory;

  @Column({ length: 20 })
  unit: string;

  @Column({ 
    type: 'enum', 
    enum: ItemStatus,
    default: ItemStatus.ACTIVE 
  })
  status: ItemStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  currentStock: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  reorderPoint: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  maxStock: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  standardCost: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  averageCost: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  lastCost: number;

  @Column({ length: 100, nullable: true })
  brand: string;

  @Column({ length: 100, nullable: true })
  model: string;

  @Column({ length: 50, nullable: true })
  serialNumberPrefix: string;

  @Column({ type: 'boolean', default: false })
  isSerialControlled: boolean;

  @Column({ type: 'boolean', default: false })
  isBatchControlled: boolean;

  @Column({ type: 'int', default: 12 })
  shelfLifeMonths: number;

  @Column({ length: 100, nullable: true })
  storageLocation: string;

  @Column({ type: 'json', nullable: true })
  specifications: object;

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
  @OneToMany(() => InventoryLot, lot => lot.item)
  lots: InventoryLot[];

  @OneToMany(() => InventoryTransaction, txn => txn.item)
  transactions: InventoryTransaction[];
}
