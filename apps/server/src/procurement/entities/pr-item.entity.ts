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
import { PurchaseRequest } from './purchase-request.entity';

@Entity('pr_items')
@Index(['purchaseRequestId'])
export class PRItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 36 })
  purchaseRequestId: string;

  @Column({ type: 'int' })
  lineNumber: number;

  @Column({ length: 50, nullable: true })
  itemCode: string;

  @Column({ length: 255 })
  itemName: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  specifications: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  quantity: number;

  @Column({ length: 20 })
  unit: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  estimatedUnitPrice: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  estimatedTotalPrice: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'json', nullable: true })
  technicalSpecs: object;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36, nullable: true })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  updatedBy: string;

  // Relationships
  @ManyToOne(() => PurchaseRequest, pr => pr.items)
  @JoinColumn({ name: 'purchaseRequestId' })
  purchaseRequest: PurchaseRequest;
}
