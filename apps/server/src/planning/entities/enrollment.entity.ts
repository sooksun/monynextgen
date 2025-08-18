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

@Entity('enrollments')
@Index(['fiscalYearId', 'gradeLevel'], { unique: true })
export class Enrollment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 20 })
  gradeLevel: string; // ระดับชั้น เช่น "ป.1", "ป.2", "ม.1"

  @Column({ type: 'int' })
  studentCount: number; // จำนวนนักเรียน

  @Column({ type: 'date', nullable: true })
  countDate: Date; // วันที่นับ

  @Column({ length: 255, nullable: true })
  remarks: string;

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
  @ManyToOne(() => FiscalYear, (fiscalYear) => fiscalYear.enrollments)
  @JoinColumn({ name: 'fiscalYearId' })
  fiscalYear: FiscalYear;

  // Computed properties
  get displayName(): string {
    return `${this.gradeLevel} (${this.studentCount} คน)`;
  }
}