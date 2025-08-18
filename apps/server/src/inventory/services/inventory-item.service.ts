import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryItem } from '../entities/inventory-item.entity';

// Import enums
enum ItemCategory {
  OFFICE_SUPPLIES = 'office_supplies',
  TEACHING_MATERIALS = 'teaching_materials',
  COMPUTER_EQUIPMENT = 'computer_equipment',
  FURNITURE = 'furniture',
  CLEANING_SUPPLIES = 'cleaning_supplies',
  MAINTENANCE_SUPPLIES = 'maintenance_supplies',
  LABORATORY_EQUIPMENT = 'laboratory_equipment',
  BOOKS_PUBLICATIONS = 'books_publications',
  OTHER = 'other',
}

enum ItemStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DISCONTINUED = 'discontinued',
}

export interface CreateInventoryItemDto {
  code: string;
  name: string;
  description?: string;
  category: ItemCategory;
  unit: string;
  status?: ItemStatus;
  reorderPoint?: number;
  maxStock?: number;
  standardCost?: number;
  brand?: string;
  model?: string;
  barcode?: string;
  location?: string;
  supplier?: string;
  specifications?: object;
  notes?: string;
}

export interface UpdateInventoryItemDto extends Partial<CreateInventoryItemDto> {}

@Injectable()
export class InventoryItemService {
  constructor(
    @InjectRepository(InventoryItem)
    private inventoryItemRepository: Repository<InventoryItem>,
  ) {}

  async create(createDto: CreateInventoryItemDto, createdBy: string): Promise<InventoryItem> {
    // Check if item with same code already exists
    const existingItem = await this.inventoryItemRepository.findOne({
      where: { code: createDto.code },
    });

    if (existingItem) {
      throw new ConflictException('Item with this code already exists');
    }

    const item = this.inventoryItemRepository.create({
      ...createDto,
      status: createDto.status || ItemStatus.ACTIVE,
      currentStock: 0,
      averageCost: createDto.standardCost || 0,
      lastCost: createDto.standardCost || 0,
      createdBy,
    });

    return this.inventoryItemRepository.save(item);
  }

  async findAll(
    page = 1, 
    limit = 10, 
    search?: string, 
    category?: ItemCategory,
    status?: ItemStatus,
    lowStock?: boolean
  ): Promise<{
    data: InventoryItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const query = this.inventoryItemRepository.createQueryBuilder('item');

    if (search) {
      query.andWhere(
        '(item.code LIKE :search OR item.name LIKE :search OR item.description LIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (category) {
      query.andWhere('item.category = :category', { category });
    }

    if (status) {
      query.andWhere('item.status = :status', { status });
    }

    if (lowStock) {
      query.andWhere('item.currentStock <= item.reorderPoint');
    }

    query.orderBy('item.code', 'ASC');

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

  async findOne(id: string): Promise<InventoryItem> {
    const item = await this.inventoryItemRepository.findOne({
      where: { id },
      relations: ['lots', 'transactions'],
    });

    if (!item) {
      throw new NotFoundException('Inventory item not found');
    }

    return item;
  }

  async findByCode(code: string): Promise<InventoryItem | null> {
    return this.inventoryItemRepository.findOne({
      where: { code },
    });
  }

  async update(id: string, updateDto: UpdateInventoryItemDto, updatedBy: string): Promise<InventoryItem> {
    const item = await this.findOne(id);

    // Check if code is being updated and if it conflicts with another item
    if (updateDto.code && updateDto.code !== item.code) {
      const existingItem = await this.inventoryItemRepository.findOne({
        where: { code: updateDto.code },
      });

      if (existingItem) {
        throw new ConflictException('Item with this code already exists');
      }
    }

    Object.assign(item, updateDto, { updatedBy });
    return this.inventoryItemRepository.save(item);
  }

  async updateStatus(id: string, status: ItemStatus, updatedBy: string): Promise<InventoryItem> {
    const item = await this.findOne(id);
    item.status = status;
    item.updatedBy = updatedBy;
    return this.inventoryItemRepository.save(item);
  }

  async updateStock(id: string, newStock: number, newAverageCost?: number, newLastCost?: number): Promise<InventoryItem> {
    const item = await this.findOne(id);
    item.currentStock = newStock;
    
    if (newAverageCost !== undefined) {
      item.averageCost = newAverageCost;
    }
    
    if (newLastCost !== undefined) {
      item.lastCost = newLastCost;
    }

    return this.inventoryItemRepository.save(item);
  }

  async remove(id: string): Promise<void> {
    const item = await this.findOne(id);
    
    // Check if item has stock or transactions
    if (item.currentStock > 0) {
      throw new ConflictException('Cannot delete item with current stock');
    }

    const hasTransactions = await this.inventoryItemRepository
      .createQueryBuilder('item')
      .leftJoin('item.transactions', 'txn')
      .where('item.id = :id', { id })
      .andWhere('txn.id IS NOT NULL')
      .getOne();

    if (hasTransactions) {
      throw new ConflictException('Cannot delete item with transaction history');
    }

    await this.inventoryItemRepository.remove(item);
  }

  async getActiveItems(): Promise<InventoryItem[]> {
    return this.inventoryItemRepository.find({
      where: { status: ItemStatus.ACTIVE },
      order: { code: 'ASC' },
    });
  }

  async getLowStockItems(): Promise<InventoryItem[]> {
    return this.inventoryItemRepository
      .createQueryBuilder('item')
      .where('item.status = :status', { status: ItemStatus.ACTIVE })
      .andWhere('item.currentStock <= item.reorderPoint')
      .andWhere('item.reorderPoint > 0')
      .orderBy('item.code', 'ASC')
      .getMany();
  }

  async getItemsByCategory(category: ItemCategory): Promise<InventoryItem[]> {
    return this.inventoryItemRepository.find({
      where: { category, status: ItemStatus.ACTIVE },
      order: { code: 'ASC' },
    });
  }

  async getStockValue(): Promise<{ totalValue: number; totalItems: number }> {
    const result = await this.inventoryItemRepository
      .createQueryBuilder('item')
      .select('SUM(item.currentStock * item.averageCost)', 'totalValue')
      .addSelect('COUNT(*)', 'totalItems')
      .where('item.status = :status', { status: ItemStatus.ACTIVE })
      .getRawOne();

    return {
      totalValue: parseFloat(result.totalValue) || 0,
      totalItems: parseInt(result.totalItems, 10) || 0,
    };
  }

  async seedDefaultCategories(): Promise<void> {
    const defaultItems = [
      {
        code: 'OFF-001',
        name: 'กระดาษ A4',
        description: 'กระดาษ A4 80 แกรม',
        category: ItemCategory.OFFICE_SUPPLIES,
        unit: 'รีม',
        reorderPoint: 10,
        maxStock: 100,
        standardCost: 120,
      },
      {
        code: 'TEA-001',
        name: 'ปากกาหมึกซึม',
        description: 'ปากกาหมึกซึมสีน้ำเงิน',
        category: ItemCategory.TEACHING_MATERIALS,
        unit: 'ด้าม',
        reorderPoint: 20,
        maxStock: 200,
        standardCost: 15,
      },
      {
        code: 'COM-001',
        name: 'เมาส์คอมพิวเตอร์',
        description: 'เมาส์ออปติคอล USB',
        category: ItemCategory.COMPUTER_EQUIPMENT,
        unit: 'ชิ้น',
        reorderPoint: 5,
        maxStock: 50,
        standardCost: 250,
      },
    ];

    for (const itemData of defaultItems) {
      const existing = await this.findByCode(itemData.code);
      if (!existing) {
        await this.create(itemData, 'system');
      }
    }
  }
}
