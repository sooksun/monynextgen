import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProcurementMethod } from '../entities/procurement-method.entity';

// Import enum from entity file
enum ProcMethodType {
  SPECIFIC = 'specific',
  EMARKET = 'emarket',
  EBIDDING = 'ebidding',
  INQUIRY = 'inquiry',
  DIRECT = 'direct',
}

export interface CreateProcurementMethodDto {
  code: string;
  name: string;
  description?: string;
  type: ProcMethodType;
  minAmount?: number;
  maxAmount?: number;
  isActive?: boolean;
  regulations?: string;
  requirements?: any;
}

export interface UpdateProcurementMethodDto extends Partial<CreateProcurementMethodDto> {}

@Injectable()
export class ProcurementMethodService {
  constructor(
    @InjectRepository(ProcurementMethod)
    private procurementMethodRepository: Repository<ProcurementMethod>,
  ) {}

  async create(createDto: CreateProcurementMethodDto, createdBy: string): Promise<ProcurementMethod> {
    // Check if method with same code already exists
    const existingMethod = await this.procurementMethodRepository.findOne({
      where: { code: createDto.code },
    });

    if (existingMethod) {
      throw new ConflictException('Procurement method with this code already exists');
    }

    const method = this.procurementMethodRepository.create({
      ...createDto,
      createdBy,
    });

    return this.procurementMethodRepository.save(method);
  }

  async findAll(): Promise<ProcurementMethod[]> {
    return this.procurementMethodRepository.find({
      order: { code: 'ASC' },
    });
  }

  async findActive(): Promise<ProcurementMethod[]> {
    return this.procurementMethodRepository.find({
      where: { isActive: true },
      order: { code: 'ASC' },
    });
  }

  async findOne(id: string): Promise<ProcurementMethod> {
    const method = await this.procurementMethodRepository.findOne({
      where: { id },
      relations: ['purchaseRequests'],
    });

    if (!method) {
      throw new NotFoundException('Procurement method not found');
    }

    return method;
  }

  async findByCode(code: string): Promise<ProcurementMethod | null> {
    return this.procurementMethodRepository.findOne({
      where: { code },
    });
  }

  async update(id: string, updateDto: UpdateProcurementMethodDto, updatedBy: string): Promise<ProcurementMethod> {
    const method = await this.findOne(id);

    // Check if code is being updated and if it conflicts with another method
    if (updateDto.code && updateDto.code !== method.code) {
      const existingMethod = await this.procurementMethodRepository.findOne({
        where: { code: updateDto.code },
      });

      if (existingMethod) {
        throw new ConflictException('Procurement method with this code already exists');
      }
    }

    Object.assign(method, updateDto, { updatedBy });
    return this.procurementMethodRepository.save(method);
  }

  async remove(id: string): Promise<void> {
    const method = await this.findOne(id);
    
    // Check if method has any associated purchase requests
    const hasAssociations = await this.procurementMethodRepository
      .createQueryBuilder('method')
      .leftJoin('method.purchaseRequests', 'pr')
      .where('method.id = :id', { id })
      .andWhere('pr.id IS NOT NULL')
      .getOne();

    if (hasAssociations) {
      throw new ConflictException('Cannot delete procurement method with existing purchase requests');
    }

    await this.procurementMethodRepository.remove(method);
  }

  async updateStatus(id: string, isActive: boolean, updatedBy: string): Promise<ProcurementMethod> {
    const method = await this.findOne(id);
    method.isActive = isActive;
    method.updatedBy = updatedBy;
    return this.procurementMethodRepository.save(method);
  }

  async findByAmountRange(amount: number): Promise<ProcurementMethod[]> {
    return this.procurementMethodRepository
      .createQueryBuilder('method')
      .where('method.isActive = :isActive', { isActive: true })
      .andWhere(
        '(method.minAmount IS NULL OR method.minAmount <= :amount)',
        { amount },
      )
      .andWhere(
        '(method.maxAmount IS NULL OR method.maxAmount >= :amount)',
        { amount },
      )
      .orderBy('method.code', 'ASC')
      .getMany();
  }

  async seedDefaultMethods(): Promise<void> {
    const defaultMethods = [
      {
        code: 'SP',
        name: 'วิธีพิเศษ',
        description: 'การจัดซื้อจัดจ้างโดยวิธีพิเศษ',
        type: ProcMethodType.SPECIFIC,
        maxAmount: 100000,
        isActive: true,
        regulations: 'ระเบียบสำนักนายกรัฐมนตรีว่าด้วยการพัสดุ พ.ศ. 2560',
      },
      {
        code: 'EM',
        name: 'ตลาดอิเล็กทรอนิกส์',
        description: 'การจัดซื้อจัดจ้างผ่านระบบตลาดอิเล็กทรอนิกส์',
        type: ProcMethodType.EMARKET,
        minAmount: 100001,
        maxAmount: 500000,
        isActive: true,
        regulations: 'ระเบียบสำนักนายกรัฐมนตรีว่าด้วยการพัสดุ พ.ศ. 2560',
      },
      {
        code: 'EB',
        name: 'ประกวดราคาอิเล็กทรอนิกส์',
        description: 'การประกวดราคาผ่านระบบอิเล็กทรอนิกส์',
        type: ProcMethodType.EBIDDING,
        minAmount: 500001,
        isActive: true,
        regulations: 'ระเบียบสำนักนายกรัฐมนตรีว่าด้วยการพัสดุ พ.ศ. 2560',
      },
    ];

    for (const methodData of defaultMethods) {
      const existing = await this.findByCode(methodData.code);
      if (!existing) {
        await this.create(methodData, 'system');
      }
    }
  }
}
