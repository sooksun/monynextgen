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
import { FiscalYear } from './fiscal-year.entity';
import { ProjectBudget } from './project-budget.entity';

@Entity('budget_heads')
@Index(['fiscalYearId', 'code'], { unique: true })
export class BudgetHead {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 20 })
  code: string; // รหัสหัวงบ เช่น "001", "002"

  @Column({ length: 255 })
  name: string; // ชื่อหัวงบ

  @Column({ length: 500, nullable: true })
  description: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  ratePerStudent: number; // อัตราต่อหัวนักเรียน

  @Column({ length: 50, nullable: true })
  category: string; // หมวดหมู่งบ เช่น "ลงทุน", "ดำเนินงาน"

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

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

  // Relations
  @ManyToOne(() => FiscalYear, (fiscalYear) => fiscalYear.budgetHeads)
  @JoinColumn({ name: 'fiscalYearId' })
  fiscalYear: FiscalYear;

  @OneToMany(() => ProjectBudget, (projectBudget) => projectBudget.budgetHead)
  projectBudgets: ProjectBudget[];

  // Computed properties
  get displayName(): string {
    return `${this.code} - ${this.name}`;
  }
}