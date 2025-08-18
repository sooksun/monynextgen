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
import { User } from '../../users/entities/user.entity';
import { FiscalYear } from '../../planning/entities/fiscal-year.entity';

@Entity('daily_cash_reports')
@Index(['reportDate'], { unique: true })
@Index(['fiscalYearId'])
export class DailyCashReport {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'date', unique: true })
  reportDate: Date;

  @Column({ length: 36 })
  fiscalYearId: string;

  // Budget Fund
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  budgetFundOpeningBalance: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  budgetFundIncome: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  budgetFundExpense: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  budgetFundClosingBalance: number;

  // Non-Budget Fund
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  nonBudgetFundOpeningBalance: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  nonBudgetFundIncome: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  nonBudgetFundExpense: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  nonBudgetFundClosingBalance: number;

  // Deposit Fund
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  depositFundOpeningBalance: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  depositFundIncome: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  depositFundExpense: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  depositFundClosingBalance: number;

  // Documents Representing Cash
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  documentsCashOpeningBalance: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  documentsCashIncome: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  documentsCashExpense: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  documentsCashClosingBalance: number;

  // Revenue Remittance
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  revenueRemittanceOpeningBalance: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  revenueRemittanceIncome: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  revenueRemittanceExpense: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  revenueRemittanceClosingBalance: number;

  // Summary
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalOpeningBalance: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalIncome: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalExpense: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalClosingBalance: number;

  @Column({ type: 'boolean', default: false })
  isFinalized: boolean;

  @Column({ length: 36, nullable: true })
  finalizedBy: string;

  @Column({ type: 'date', nullable: true })
  finalizedDate: Date;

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
  @ManyToOne(() => FiscalYear)
  @JoinColumn({ name: 'fiscalYearId' })
  fiscalYear: FiscalYear;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'finalizedBy' })
  finalizer: User;

  // Computed properties
  get totalNetChange(): number {
    return this.totalIncome - this.totalExpense;
  }

  get isBalanced(): boolean {
    return Math.abs(this.totalOpeningBalance + this.totalNetChange - this.totalClosingBalance) < 0.01;
  }
}
