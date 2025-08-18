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
import { Contract } from './contract.entity';
import { User } from '../../users/entities/user.entity';
import { GRItem } from './gr-item.entity';

enum GRStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('goods_receipts')
@Index(['grNo'], { unique: true })
@Index(['contractId'])
@Index(['status'])
export class GoodsReceipt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  grNo: string;

  @Column({ length: 36 })
  contractId: string;

  @Column({ type: 'date' })
  grDate: Date;

  @Column({ type: 'date', nullable: true })
  deliveryDate: Date;

  @Column({ length: 50, nullable: true })
  deliveryNote: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  acceptedAmount: number;

  @Column({ 
    type: 'enum', 
    enum: GRStatus,
    default: GRStatus.PENDING 
  })
  status: GRStatus;

  @Column({ type: 'text', nullable: true })
  inspectionNotes: string;

  @Column({ type: 'text', nullable: true })
  qualityNotes: string;

  @Column({ type: 'boolean', default: true })
  qualityAccepted: boolean;

  @Column({ length: 36, nullable: true })
  inspectedBy: string;

  @Column({ type: 'date', nullable: true })
  inspectionDate: Date;

  @Column({ length: 36, nullable: true })
  approvedBy: string;

  @Column({ type: 'date', nullable: true })
  approvedDate: Date;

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
  @ManyToOne(() => Contract, contract => contract.goodsReceipts)
  @JoinColumn({ name: 'contractId' })
  contract: Contract;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'inspectedBy' })
  inspector: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'approvedBy' })
  approver: User;

  @OneToMany(() => GRItem, item => item.goodsReceipt)
  items: GRItem[];
}
