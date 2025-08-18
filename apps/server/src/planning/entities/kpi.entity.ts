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
import { PlanTask } from './plan-task.entity';

@Entity('kpis')
@Index(['planTaskId'])
export class Kpi {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string; // ชื่อ KPI

  @Column({ type: 'text', nullable: true })
  description: string; // คำอธิบาย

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
  actual: number; // ผลงานจริง

  @Column({ length: 50, nullable: true })
  unit: string; // หน่วยวัด

  @Column({ length: 100, nullable: true })
  measurementMethod: string; // วิธีการวัด

  @Column({ length: 100, nullable: true })
  dataSource: string; // แหล่งข้อมูล

  @Column({ length: 50, nullable: true })
  frequency: string; // ความถี่การวัด

  @Column({ type: 'date', nullable: true })
  targetDate: Date; // วันที่เป้าหมาย

  @Column({ type: 'date', nullable: true })
  actualDate: Date; // วันที่ผลงานจริง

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
  planTaskId: string;

  // Relations
  @ManyToOne(() => PlanTask, (planTask) => planTask.kpis)
  @JoinColumn({ name: 'planTaskId' })
  planTask: PlanTask;

  // Computed properties
  get displayName(): string {
    return this.name;
  }

  get achievementPercentage(): number {
    if (!this.target || this.target === 0) return 0;
    if (!this.actual) return 0;
    return (this.actual / this.target) * 100;
  }

  get isTargetMet(): boolean {
    return this.achievementPercentage >= 100;
  }

  get variance(): number {
    if (!this.target || !this.actual) return 0;
    return this.actual - this.target;
  }
}