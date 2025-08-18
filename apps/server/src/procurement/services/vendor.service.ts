import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vendor } from '../entities/vendor.entity';

// Import enums from entity file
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

export interface CreateVendorDto {
  name: string;
  taxId: string;
  businessRegistrationNumber?: string;
  type: VendorType;
  address?: string;
  zipCode?: string;
  province?: string;
  district?: string;
  subDistrict?: string;
  phone?: string;
  mobile?: string;
  fax?: string;
  email?: string;
  website?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  bankName?: string;
  bankBranch?: string;
  accountNumber?: string;
  accountName?: string;
  vatRate?: number;
  withholdingTaxRate?: number;
  qualifications?: any;
  certifications?: any;
  notes?: string;
}

export interface UpdateVendorDto extends Partial<CreateVendorDto> {}

@Injectable()
export class VendorService {
  constructor(
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
  ) {}

  async create(createVendorDto: CreateVendorDto, createdBy: string): Promise<Vendor> {
    // Check if vendor with same taxId already exists
    const existingVendor = await this.vendorRepository.findOne({
      where: { taxId: createVendorDto.taxId },
    });

    if (existingVendor) {
      throw new ConflictException('Vendor with this Tax ID already exists');
    }

    const vendor = this.vendorRepository.create({
      ...createVendorDto,
      createdBy,
    });

    return this.vendorRepository.save(vendor);
  }

  async findAll(page = 1, limit = 10, search?: string, status?: string): Promise<{
    data: Vendor[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const query = this.vendorRepository.createQueryBuilder('vendor');

    if (search) {
      query.andWhere(
        '(vendor.name LIKE :search OR vendor.taxId LIKE :search OR vendor.email LIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (status) {
      query.andWhere('vendor.status = :status', { status });
    }

    query.orderBy('vendor.createdAt', 'DESC');

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Vendor> {
    const vendor = await this.vendorRepository.findOne({
      where: { id },
      relations: ['purchaseRequests', 'contracts'],
    });

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    return vendor;
  }

  async update(id: string, updateVendorDto: UpdateVendorDto, updatedBy: string): Promise<Vendor> {
    const vendor = await this.findOne(id);

    // Check if taxId is being updated and if it conflicts with another vendor
    if (updateVendorDto.taxId && updateVendorDto.taxId !== vendor.taxId) {
      const existingVendor = await this.vendorRepository.findOne({
        where: { taxId: updateVendorDto.taxId },
      });

      if (existingVendor) {
        throw new ConflictException('Vendor with this Tax ID already exists');
      }
    }

    Object.assign(vendor, updateVendorDto, { updatedBy });
    return this.vendorRepository.save(vendor);
  }

  async remove(id: string): Promise<void> {
    const vendor = await this.findOne(id);
    
    // Check if vendor has any associated purchase requests or contracts
    const hasAssociations = await this.vendorRepository
      .createQueryBuilder('vendor')
      .leftJoin('vendor.purchaseRequests', 'pr')
      .leftJoin('vendor.contracts', 'contract')
      .where('vendor.id = :id', { id })
      .andWhere('(pr.id IS NOT NULL OR contract.id IS NOT NULL)')
      .getOne();

    if (hasAssociations) {
      throw new ConflictException('Cannot delete vendor with existing purchase requests or contracts');
    }

    await this.vendorRepository.remove(vendor);
  }

  async findByTaxId(taxId: string): Promise<Vendor | null> {
    return this.vendorRepository.findOne({
      where: { taxId },
    });
  }

  async updateStatus(id: string, status: VendorStatus, updatedBy: string): Promise<Vendor> {
    const vendor = await this.findOne(id);
    vendor.status = status;
    vendor.updatedBy = updatedBy;
    return this.vendorRepository.save(vendor);
  }

  async getActiveVendors(): Promise<Vendor[]> {
    return this.vendorRepository.find({
      where: { status: VendorStatus.ACTIVE },
      order: { name: 'ASC' },
    });
  }
}
