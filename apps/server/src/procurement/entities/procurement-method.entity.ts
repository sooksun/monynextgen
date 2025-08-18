import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { PurchaseRequest } from './purchase-request.entity';

enum ProcMethodType {
  SPECIFIC = 'specific',
  EMARKET = 'emarket',
  EBIDDING = 'ebidding',
  INQUIRY = 'inquiry',
  DIRECT = 'direct',
}

@Entity('procurement_methods')
@Index(['code'], { unique: true })
export class ProcurementMethod {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 20, unique: true })
  code: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 255, nullable: true })
  description: string;

  @Column({ 
    type: 'enum', 
    enum: ProcMethodType,
    default: ProcMethodType.SPECIFIC 
  })
  type: ProcMethodType;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  minAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  maxAmount: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'text', nullable: true })
  regulations: string;

  @Column({ type: 'json', nullable: true })
  requirements: object;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36, nullable: true })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  updatedBy: string;

  // Relationships
  @OneToMany(() => PurchaseRequest, pr => pr.procurementMethod)
  purchaseRequests: PurchaseRequest[];
}
