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
import { PurchaseRequest } from './purchase-request.entity';
import { Vendor } from './vendor.entity';
import { User } from '../../users/entities/user.entity';
import { ContractItem } from './contract-item.entity';
import { GoodsReceipt } from './goods-receipt.entity';

enum ContractStatus {
  DRAFT = 'draft',
  SIGNED = 'signed',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  TERMINATED = 'terminated',
}

enum ContractType {
  GOODS = 'goods',
  SERVICES = 'services',
  CONSTRUCTION = 'construction',
  CONSULTING = 'consulting',
}

@Entity('contracts')
@Index(['contractNo'], { unique: true })
@Index(['poNo'], { unique: true })
@Index(['purchaseRequestId'])
@Index(['vendorId'])
@Index(['status'])
export class Contract {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  contractNo: string;

  @Column({ length: 50, unique: true })
  poNo: string;

  @Column({ length: 36 })
  purchaseRequestId: string;

  @Column({ length: 36 })
  vendorId: string;

  @Column({ length: 255 })
  title: string;

  @Column({ 
    type: 'enum', 
    enum: ContractType,
    default: ContractType.GOODS 
  })
  type: ContractType;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  totalAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  vatAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  withholdingTaxAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  netAmount: number;

  @Column({ 
    type: 'enum', 
    enum: ContractStatus,
    default: ContractStatus.DRAFT 
  })
  status: ContractStatus;

  @Column({ type: 'date' })
  contractDate: Date;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  endDate: Date;

  @Column({ type: 'date', nullable: true })
  signedDate: Date;

  @Column({ length: 36, nullable: true })
  signedBy: string;

  @Column({ type: 'int', default: 30 })
  paymentTermDays: number;

  @Column({ type: 'text', nullable: true })
  paymentTerms: string;

  @Column({ type: 'text', nullable: true })
  deliveryTerms: string;

  @Column({ type: 'text', nullable: true })
  specialConditions: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  performanceGuaranteePercent: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  performanceGuaranteeAmount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  advancePaymentPercent: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  advancePaymentAmount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  retentionPercent: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  retentionAmount: number;

  @Column({ type: 'json', nullable: true })
  attachments: object;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36 })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  updatedBy: string;

  // Relationships
  @ManyToOne(() => PurchaseRequest, pr => pr.contracts)
  @JoinColumn({ name: 'purchaseRequestId' })
  purchaseRequest: PurchaseRequest;

  @ManyToOne(() => Vendor, vendor => vendor.contracts)
  @JoinColumn({ name: 'vendorId' })
  vendor: Vendor;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'signedBy' })
  signer: User;

  @OneToMany(() => ContractItem, item => item.contract)
  items: ContractItem[];

  @OneToMany(() => GoodsReceipt, gr => gr.contract)
  goodsReceipts: GoodsReceipt[];
}
