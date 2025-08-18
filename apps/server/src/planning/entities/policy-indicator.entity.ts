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
import { PolicyGoal } from './policy-goal.entity';

@Entity('policy_indicators')
@Index(['policyGoalId'])
export class PolicyIndicator {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string; // ชื่อตัวชี้วัด

  @Column({ type: 'text', nullable: true })
  description: string; // คำอธิบาย

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  baseline: number; // ค่าฐาน

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  target: number; // เป้าหมาย

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  actual: number; // ผลการดำเนินงานจริง

  @Column({ length: 50, nullable: true })
  unit: string; // หน่วยวัด

  @Column({ length: 100, nullable: true })
  measurementMethod: string; // วิธีการวัด

  @Column({ length: 100, nullable: true })
  dataSource: string; // แหล่งข้อมูล

  @Column({ length: 100, nullable: true })
  frequency: string; // ความถี่ในการวัด

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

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
  policyGoalId: string;

  // Relations
  @ManyToOne(() => PolicyGoal, (policyGoal) => policyGoal.indicators)
  @JoinColumn({ name: 'policyGoalId' })
  policyGoal: PolicyGoal;

  // Computed properties
  get displayName(): string {
    return this.name;
  }

  get achievementPercentage(): number {
    if (!this.target || this.target === 0) return 0;
    if (!this.actual) return 0;
    return (this.actual / this.target) * 100;
  }

  get varianceFromTarget(): number {
    if (!this.target || !this.actual) return 0;
    return this.actual - this.target;
  }
}