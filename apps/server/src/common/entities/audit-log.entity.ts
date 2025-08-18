import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('audit_logs')
@Index(['module', 'recordId'])
@Index(['userId', 'createdAt'])
@Index(['createdAt'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  module: string; // auth, planning, procurement, inventory, finance

  @Column({ length: 50 })
  action: string; // create, update, delete, approve, reject

  @Column({ length: 36 })
  recordId: string; // ID of the affected record

  @Column({ length: 100, nullable: true })
  recordType: string; // entity name like 'project', 'pr', 'po'

  @Column({ type: 'json', nullable: true })
  oldData: any; // Previous data before change

  @Column({ type: 'json', nullable: true })
  newData: any; // New data after change

  @Column({ length: 255, nullable: true })
  description: string; // Human readable description

  @Column({ length: 45, nullable: true })
  ipAddress: string;

  @Column({ length: 255, nullable: true })
  userAgent: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ length: 36 })
  userId: string;

  // Relations
  @ManyToOne(() => User, (user) => user.auditLogs)
  @JoinColumn({ name: 'userId' })
  user: User;
}