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
import { GoodsReceipt } from './goods-receipt.entity';
import { ContractItem } from './contract-item.entity';

@Entity('gr_items')
@Index(['goodsReceiptId'])
@Index(['contractItemId'])
export class GRItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 36 })
  goodsReceiptId: string;

  @Column({ length: 36 })
  contractItemId: string;

  @Column({ type: 'int' })
  lineNumber: number;

  @Column({ length: 50, nullable: true })
  itemCode: string;

  @Column({ length: 255 })
  itemName: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  orderedQuantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  deliveredQuantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  acceptedQuantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  rejectedQuantity: number;

  @Column({ length: 20 })
  unit: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  unitPrice: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  acceptedAmount: number;

  @Column({ type: 'boolean', default: true })
  qualityAccepted: boolean;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  @Column({ type: 'text', nullable: true })
  inspectionNotes: string;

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
  @ManyToOne(() => GoodsReceipt, gr => gr.items)
  @JoinColumn({ name: 'goodsReceiptId' })
  goodsReceipt: GoodsReceipt;

  @ManyToOne(() => ContractItem)
  @JoinColumn({ name: 'contractItemId' })
  contractItem: ContractItem;
}
