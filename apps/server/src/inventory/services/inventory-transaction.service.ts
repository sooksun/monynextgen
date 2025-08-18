import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryTransaction } from '../entities/inventory-transaction.entity';
import { InventoryItem } from '../entities/inventory-item.entity';
import { InventoryLot } from '../entities/inventory-lot.entity';
import { InventoryItemService } from './inventory-item.service';

// Import enums
enum TransactionType {
  RECEIVE = 'receive',
  ISSUE = 'issue',
  ADJUST = 'adjust',
  TRANSFER = 'transfer',
  RETURN = 'return',
}

export interface CreateTransactionDto {
  itemId: string;
  lotId?: string;
  transactionType: TransactionType;
  quantity: number;
  unitCost?: number;
  referenceType?: string;
  referenceId?: string;
  referenceNumber?: string;
  description?: string;
  location?: string;
  reason?: string;
  notes?: string;
}

@Injectable()
export class InventoryTransactionService {
  constructor(
    @InjectRepository(InventoryTransaction)
    private transactionRepository: Repository<InventoryTransaction>,
    @InjectRepository(InventoryItem)
    private itemRepository: Repository<InventoryItem>,
    @InjectRepository(InventoryLot)
    private lotRepository: Repository<InventoryLot>,
    private inventoryItemService: InventoryItemService,
  ) {}

  async createReceiveTransaction(createDto: CreateTransactionDto, createdBy: string): Promise<InventoryTransaction> {
    if (createDto.transactionType !== TransactionType.RECEIVE) {
      throw new BadRequestException('Invalid transaction type for receive operation');
    }

    if (!createDto.unitCost || createDto.unitCost <= 0) {
      throw new BadRequestException('Unit cost is required and must be greater than 0 for receive transactions');
    }

    const item = await this.itemRepository.findOne({
      where: { id: createDto.itemId },
    });

    if (!item) {
      throw new NotFoundException('Inventory item not found');
    }

    // Create or find lot
    let lot: InventoryLot;
    if (createDto.lotId) {
      lot = await this.lotRepository.findOne({
        where: { id: createDto.lotId },
      });
      if (!lot) {
        throw new NotFoundException('Lot not found');
      }
    } else {
      // Create new lot
      const lotNumber = `LOT-${Date.now()}`;
      lot = this.lotRepository.create({
        itemId: createDto.itemId,
        lotNumber,
        quantityReceived: createDto.quantity,
        quantityOnHand: createDto.quantity,
        unitCost: createDto.unitCost,
        createdBy,
      });
      lot = await this.lotRepository.save(lot);
    }

    // Generate transaction number
    const transactionNumber = `TXN-${Date.now()}`;
    
    // Create transaction
    const transaction = this.transactionRepository.create({
      transactionNumber,
      itemId: createDto.itemId,
      lotId: lot.id,
      transactionType: createDto.transactionType,
      transactionDate: new Date(),
      quantity: createDto.quantity,
      unitCost: createDto.unitCost,
      totalCost: createDto.quantity * createDto.unitCost,
      balanceQuantity: item.currentStock + createDto.quantity,
      referenceType: createDto.referenceType,
      referenceId: createDto.referenceId,
      referenceNumber: createDto.referenceNumber,
      reason: createDto.reason,
      notes: createDto.notes,
      createdBy,
    });

    const savedTransaction = await this.transactionRepository.save(transaction);

    // Update item stock and costs
    const newAverageCost = this.calculateAverageCost(
      item.currentStock,
      item.averageCost,
      createDto.quantity,
      createDto.unitCost
    );

    await this.inventoryItemService.updateStock(
      createDto.itemId,
      item.currentStock + createDto.quantity,
      newAverageCost,
      createDto.unitCost
    );

    // Update lot quantity
    lot.quantityOnHand += createDto.quantity;
    await this.lotRepository.save(lot);

    return this.findOne(savedTransaction.id);
  }

  async createIssueTransaction(createDto: CreateTransactionDto, createdBy: string): Promise<InventoryTransaction> {
    if (createDto.transactionType !== TransactionType.ISSUE) {
      throw new BadRequestException('Invalid transaction type for issue operation');
    }

    const item = await this.itemRepository.findOne({
      where: { id: createDto.itemId },
    });

    if (!item) {
      throw new NotFoundException('Inventory item not found');
    }

    if (item.currentStock < createDto.quantity) {
      throw new BadRequestException('Insufficient stock for issue');
    }

    // Find available lots (FIFO)
    const availableLots = await this.lotRepository
      .createQueryBuilder('lot')
      .where('lot.itemId = :itemId', { itemId: createDto.itemId })
      .andWhere('lot.quantityOnHand > 0')
      .orderBy('lot.createdAt', 'ASC')
      .getMany();

    if (availableLots.length === 0) {
      throw new BadRequestException('No available lots for issue');
    }

    let remainingQty = createDto.quantity;
    let totalCost = 0;

    // Process lots in FIFO order
    for (const lot of availableLots) {
      if (remainingQty <= 0) break;

      const issueFromThisLot = Math.min(remainingQty, lot.quantityOnHand);
      const costFromThisLot = issueFromThisLot * lot.unitCost;
      
      totalCost += costFromThisLot;

      // Generate transaction number
      const transactionNumber = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;

      // Create transaction for this lot
      const transaction = this.transactionRepository.create({
        transactionNumber,
        itemId: createDto.itemId,
        lotId: lot.id,
        transactionType: createDto.transactionType,
        transactionDate: new Date(),
        quantity: issueFromThisLot,
        unitCost: lot.unitCost,
        totalCost: costFromThisLot,
        balanceQuantity: item.currentStock - createDto.quantity + remainingQty - issueFromThisLot,
        referenceType: createDto.referenceType,
        referenceId: createDto.referenceId,
        referenceNumber: createDto.referenceNumber,
        reason: createDto.reason,
        notes: createDto.notes,
        createdBy,
      });

      await this.transactionRepository.save(transaction);

      // Update lot quantity
      lot.quantityOnHand -= issueFromThisLot;
      await this.lotRepository.save(lot);

      remainingQty -= issueFromThisLot;
    }

    if (remainingQty > 0) {
      throw new BadRequestException('Insufficient stock in available lots');
    }

    // Update item stock
    await this.inventoryItemService.updateStock(
      createDto.itemId,
      item.currentStock - createDto.quantity
    );

    // Return the last transaction created (for simplicity)
    const lastTransaction = await this.transactionRepository.findOne({
      where: { 
        itemId: createDto.itemId,
        transactionType: TransactionType.ISSUE 
      },
      order: { createdAt: 'DESC' },
      relations: ['item', 'lot'],
    });

    return lastTransaction;
  }

  async createAdjustmentTransaction(createDto: CreateTransactionDto, createdBy: string): Promise<InventoryTransaction> {
    if (createDto.transactionType !== TransactionType.ADJUST) {
      throw new BadRequestException('Invalid transaction type for adjustment operation');
    }

    const item = await this.itemRepository.findOne({
      where: { id: createDto.itemId },
    });

    if (!item) {
      throw new NotFoundException('Inventory item not found');
    }

    // For negative adjustments, check if there's enough stock
    if (createDto.quantity < 0 && item.currentStock < Math.abs(createDto.quantity)) {
      throw new BadRequestException('Insufficient stock for negative adjustment');
    }

    const unitCost = createDto.unitCost || item.averageCost;
    const totalCost = createDto.quantity * unitCost;

    // Generate transaction number
    const transactionNumber = `TXN-${Date.now()}`;

    // Create transaction
    const transaction = this.transactionRepository.create({
      transactionNumber,
      itemId: createDto.itemId,
      lotId: createDto.lotId,
      transactionType: createDto.transactionType,
      transactionDate: new Date(),
      quantity: createDto.quantity,
      unitCost,
      totalCost,
      balanceQuantity: item.currentStock + createDto.quantity,
      referenceType: createDto.referenceType,
      referenceId: createDto.referenceId,
      referenceNumber: createDto.referenceNumber,
      reason: createDto.reason,
      notes: createDto.notes,
      createdBy,
    });

    const savedTransaction = await this.transactionRepository.save(transaction);

    // Update item stock
    await this.inventoryItemService.updateStock(
      createDto.itemId,
      item.currentStock + createDto.quantity
    );

    return this.findOne(savedTransaction.id);
  }

  async findAll(
    page = 1,
    limit = 10,
    itemId?: string,
    transactionType?: TransactionType,
    startDate?: Date,
    endDate?: Date
  ): Promise<{
    data: InventoryTransaction[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const query = this.transactionRepository
      .createQueryBuilder('txn')
      .leftJoinAndSelect('txn.item', 'item')
      .leftJoinAndSelect('txn.lot', 'lot');

    if (itemId) {
      query.andWhere('txn.itemId = :itemId', { itemId });
    }

    if (transactionType) {
      query.andWhere('txn.transactionType = :transactionType', { transactionType });
    }

    if (startDate) {
      query.andWhere('txn.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      query.andWhere('txn.createdAt <= :endDate', { endDate });
    }

    query.orderBy('txn.createdAt', 'DESC');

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

  async findOne(id: string): Promise<InventoryTransaction> {
    const transaction = await this.transactionRepository.findOne({
      where: { id },
      relations: ['item', 'lot'],
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  async getTransactionsByItem(itemId: string): Promise<InventoryTransaction[]> {
    return this.transactionRepository.find({
      where: { itemId },
      relations: ['lot'],
      order: { createdAt: 'DESC' },
    });
  }

  async getTransactionsByLot(lotId: string): Promise<InventoryTransaction[]> {
    return this.transactionRepository.find({
      where: { lotId },
      relations: ['item'],
      order: { createdAt: 'DESC' },
    });
  }

  private calculateAverageCost(
    currentStock: number,
    currentAverageCost: number,
    newQuantity: number,
    newUnitCost: number
  ): number {
    if (currentStock === 0) {
      return newUnitCost;
    }

    const totalCurrentValue = currentStock * currentAverageCost;
    const totalNewValue = newQuantity * newUnitCost;
    const totalQuantity = currentStock + newQuantity;

    return (totalCurrentValue + totalNewValue) / totalQuantity;
  }

  async getMovementSummary(itemId: string, startDate?: Date, endDate?: Date): Promise<{
    received: number;
    issued: number;
    adjusted: number;
    balance: number;
  }> {
    const query = this.transactionRepository
      .createQueryBuilder('txn')
      .where('txn.itemId = :itemId', { itemId });

    if (startDate) {
      query.andWhere('txn.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      query.andWhere('txn.createdAt <= :endDate', { endDate });
    }

    const transactions = await query.getMany();

    const summary = {
      received: 0,
      issued: 0,
      adjusted: 0,
      balance: 0,
    };

    for (const txn of transactions) {
      switch (txn.transactionType) {
        case TransactionType.RECEIVE:
          summary.received += txn.quantity;
          break;
        case TransactionType.ISSUE:
          summary.issued += txn.quantity;
          break;
        case TransactionType.ADJUST:
          summary.adjusted += txn.quantity;
          break;
      }
    }

    const item = await this.itemRepository.findOne({
      where: { id: itemId },
    });

    summary.balance = item ? item.currentStock : 0;

    return summary;
  }
}
