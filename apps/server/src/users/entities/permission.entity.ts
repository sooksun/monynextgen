import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
} from 'typeorm';
import { Role } from './role.entity';

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  name: string;

  @Column({ length: 100 })
  displayName: string;

  @Column({ length: 255, nullable: true })
  description: string;

  @Column({ length: 50 })
  module: string; // auth, planning, procurement, inventory, finance, reports

  @Column({ length: 50 })
  action: string; // create, read, update, delete, approve, export

  @Column({ length: 50, nullable: true })
  resource: string; // specific resource within module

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

  // Relations
  @ManyToMany(() => Role, (role) => role.permissions)
  roles: Role[];
}