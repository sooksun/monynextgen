import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { PurchaseRequest } from './purchase-request.entity';
import { Contract } from './contract.entity';

enum VendorStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  BLACKLISTED = 'blacklisted',
}

enum VendorType {
  INDIVIDUAL = 'individual',
  COMPANY = 'company',
  GOVERNMENT = 'government',
  NGO = 'ngo',
}

@Entity('vendors')
@Index(['taxId'], { unique: true })
@Index(['status'])
export class Vendor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 13, unique: true })
  taxId: string;

  @Column({ length: 100, nullable: true })
  businessRegistrationNumber: string;

  @Column({ 
    type: 'enum', 
    enum: VendorType,
    default: VendorType.COMPANY 
  })
  type: VendorType;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ length: 10, nullable: true })
  zipCode: string;

  @Column({ length: 50, nullable: true })
  province: string;

  @Column({ length: 50, nullable: true })
  district: string;

  @Column({ length: 50, nullable: true })
  subDistrict: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 20, nullable: true })
  mobile: string;

  @Column({ length: 20, nullable: true })
  fax: string;

  @Column({ length: 150, nullable: true })
  email: string;

  @Column({ length: 255, nullable: true })
  website: string;

  @Column({ length: 100, nullable: true })
  contactPerson: string;

  @Column({ length: 20, nullable: true })
  contactPhone: string;

  @Column({ length: 150, nullable: true })
  contactEmail: string;

  // Banking information
  @Column({ length: 100, nullable: true })
  bankName: string;

  @Column({ length: 50, nullable: true })
  bankBranch: string;

  @Column({ length: 20, nullable: true })
  accountNumber: string;

  @Column({ length: 100, nullable: true })
  accountName: string;

  @Column({ 
    type: 'enum', 
    enum: VendorStatus,
    default: VendorStatus.ACTIVE 
  })
  status: VendorStatus;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  vatRate: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  withholdingTaxRate: number;

  @Column({ type: 'json', nullable: true })
  qualifications: object;

  @Column({ type: 'json', nullable: true })
  certifications: object;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ length: 36, nullable: true })
  createdBy: string;

  @Column({ length: 36, nullable: true })
  updatedBy: string;

  // Relationships
  @OneToMany(() => PurchaseRequest, pr => pr.selectedVendor)
  purchaseRequests: PurchaseRequest[];

  @OneToMany(() => Contract, contract => contract.vendor)
  contracts: Contract[];
}
