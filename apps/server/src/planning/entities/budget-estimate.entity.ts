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
import { FiscalYear } from './fiscal-year.entity';
import { BudgetHead } from './budget-head.entity';

@Entity('budget_estimates')
@Index(['fiscalYearId', 'budgetHeadId'], { unique: true })
export class BudgetEstimate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  estimatedAmount: number; // ประมาณการงบประมาณ

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  allocatedAmount: number; // งบที่ได้รับจัดสรรจริง

  @Column({ length: 500, nullable: true })
  remarks: string;

  @Column({ type: 'date', nullable: true })
  approvedDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36, nullable: true })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  updatedBy: string;

  @Column({ length: 36 })
  fiscalYearId: string;

  @Column({ length: 36 })
  budgetHeadId: string;

  // Relations
  @ManyToOne(() => FiscalYear, (fiscalYear) => fiscalYear.budgetEstimates)
  @JoinColumn({ name: 'fiscalYearId' })
  fiscalYear: FiscalYear;

  @ManyToOne(() => BudgetHead, (budgetHead) => budgetHead.projectBudgets)
  @JoinColumn({ name: 'budgetHeadId' })
  budgetHead: BudgetHead;

  // Computed properties
  get varianceAmount(): number {
    return this.allocatedAmount - this.estimatedAmount;
  }

  get variancePercentage(): number {
    if (this.estimatedAmount === 0) return 0;
    return (this.varianceAmount / this.estimatedAmount) * 100;
  }
}