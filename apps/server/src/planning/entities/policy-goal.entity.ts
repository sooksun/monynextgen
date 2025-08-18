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
import { Policy } from './policy.entity';
import { PolicyIndicator } from './policy-indicator.entity';

@Entity('policy_goals')
@Index(['policyId'])
export class PolicyGoal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  title: string; // ชื่อเป้าประสงค์

  @Column({ type: 'text' })
  description: string; // รายละเอียด

  @Column({ type: 'int', default: 0 })
  sortOrder: number; // ลำดับการแสดง

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  targetValue: number; // เป้าหมายเชิงปริมาณ

  @Column({ length: 50, nullable: true })
  targetUnit: string; // หน่วยของเป้าหมาย

  @Column({ type: 'date', nullable: true })
  targetDate: Date; // วันที่เป้าหมาย

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36, nullable: true })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  updatedBy: string;

  @Column({ length: 36 })
  policyId: string;

  // Relations
  @ManyToOne(() => Policy, (policy) => policy.goals)
  @JoinColumn({ name: 'policyId' })
  policy: Policy;

  @OneToMany(() => PolicyIndicator, (indicator) => indicator.policyGoal)
  indicators: PolicyIndicator[];

  // Computed properties
  get displayName(): string {
    return this.title;
  }
}