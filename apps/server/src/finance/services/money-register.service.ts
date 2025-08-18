import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MoneyRegister } from '../entities/money-register.entity';

// Import enums
enum RegisterType {
  BUDGET_FUND = 'budget_fund',
  NON_BUDGET_FUND = 'non_budget_fund',
  DEPOSIT_FUND = 'deposit_fund',
  DOCUMENTS_CASH = 'documents_cash',
  REVENUE_REMITTANCE = 'revenue_remittance',
}

enum MoneyType {
  CASH = 'cash',
  CHEQUE = 'cheque',
  DEPOSIT = 'deposit',
  TRANSFER = 'transfer',
  OTHER = 'other',
}

export interface CreateMoneyRegisterDto {
  registerType: RegisterType;
  transactionDate: Date;
  moneyType: MoneyType;
  description: string;
  documentType?: any;
  documentNo?: string;
  income: number;
  expense: number;
  depositReference?: string;
  refundAmount?: number;
  notes?: string;
}

export interface UpdateMoneyRegisterDto extends Partial<CreateMoneyRegisterDto> {}

@Injectable()
export class MoneyRegisterService {
  constructor(
    @InjectRepository(MoneyRegister)
    private moneyRegisterRepository: Repository<MoneyRegister>,
  ) {}

  async create(createDto: CreateMoneyRegisterDto, createdBy: string): Promise<MoneyRegister> {
    // Calculate running balance for this register type
    const balance = await this.calculateRunningBalance(createDto.registerType);
    const newBalance = balance + createDto.income - createDto.expense;

    // Validate that balance doesn't go negative
    if (newBalance < 0) {
      throw new BadRequestException('Transaction would result in negative balance');
    }

    const register = this.moneyRegisterRepository.create({
      registerType: createDto.registerType as any,
      transactionDate: createDto.transactionDate,
      moneyType: createDto.moneyType as any,
      description: createDto.description,
      documentType: createDto.documentType as any,
      documentNo: createDto.documentNo,
      income: createDto.income,
      expense: createDto.expense,
      balance: newBalance,
      depositReference: createDto.depositReference,
      refundAmount: createDto.refundAmount || 0,
      notes: createDto.notes,
      createdBy,
    });

    return this.moneyRegisterRepository.save(register);
  }

  async findAll(
    page = 1,
    limit = 10,
    registerType?: RegisterType,
    startDate?: Date,
    endDate?: Date,
    search?: string
  ): Promise<{
    data: MoneyRegister[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const query = this.moneyRegisterRepository.createQueryBuilder('register');

    if (registerType) {
      query.andWhere('register.registerType = :registerType', { registerType });
    }

    if (startDate) {
      query.andWhere('register.transactionDate >= :startDate', { startDate });
    }

    if (endDate) {
      query.andWhere('register.transactionDate <= :endDate', { endDate });
    }

    if (search) {
      query.andWhere(
        '(register.description LIKE :search OR register.documentNo LIKE :search)',
        { search: `%${search}%` }
      );
    }

    query.orderBy('register.transactionDate', 'DESC')
         .addOrderBy('register.createdAt', 'DESC');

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

  async findOne(id: string): Promise<MoneyRegister> {
    const register = await this.moneyRegisterRepository.findOne({
      where: { id },
    });

    if (!register) {
      throw new NotFoundException('Money register entry not found');
    }

    return register;
  }

  async update(id: string, updateDto: UpdateMoneyRegisterDto, updatedBy: string): Promise<MoneyRegister> {
    const register = await this.findOne(id);

          // Recalculate balance if income or expense changed
      if (updateDto.income !== undefined || updateDto.expense !== undefined) {
        const currentIncome = updateDto.income !== undefined ? updateDto.income : register.income;
        const currentExpense = updateDto.expense !== undefined ? updateDto.expense : register.expense;
        
        // Get balance before this transaction
        const previousBalance = register.balance - register.income + register.expense;
        const newBalance = previousBalance + currentIncome - currentExpense;

        if (newBalance < 0) {
          throw new BadRequestException('Update would result in negative balance');
        }

        register.balance = newBalance;
      }

    Object.assign(register, updateDto, { updatedBy });
    return this.moneyRegisterRepository.save(register);
  }

  async remove(id: string): Promise<void> {
    const register = await this.findOne(id);

    // Check if this would affect subsequent transactions
    const subsequentTransactions = await this.moneyRegisterRepository
      .createQueryBuilder('register')
      .where('register.registerType = :registerType', { registerType: register.registerType })
      .andWhere('register.createdAt > :createdAt', { createdAt: register.createdAt })
      .getCount();

    if (subsequentTransactions > 0) {
      throw new BadRequestException('Cannot delete register entry with subsequent transactions');
    }

    await this.moneyRegisterRepository.remove(register);
  }

  async getBalancesByType(): Promise<Record<RegisterType, number>> {
    const result = await this.moneyRegisterRepository
      .createQueryBuilder('register')
      .select('register.registerType', 'registerType')
      .addSelect('SUM(register.income) - SUM(register.expense)', 'balance')
      .groupBy('register.registerType')
      .getRawMany();

    const balances: Record<RegisterType, number> = {
      [RegisterType.BUDGET_FUND]: 0,
      [RegisterType.NON_BUDGET_FUND]: 0,
      [RegisterType.DEPOSIT_FUND]: 0,
      [RegisterType.DOCUMENTS_CASH]: 0,
      [RegisterType.REVENUE_REMITTANCE]: 0,
    };

    result.forEach(row => {
      balances[row.registerType as RegisterType] = parseFloat(row.balance) || 0;
    });

    return balances;
  }

  async getTransactionSummary(
    registerType?: RegisterType,
    startDate?: Date,
    endDate?: Date
  ): Promise<{
    totalIncome: number;
    totalExpense: number;
    netAmount: number;
    transactionCount: number;
  }> {
    const query = this.moneyRegisterRepository.createQueryBuilder('register');

    if (registerType) {
      query.where('register.registerType = :registerType', { registerType });
    }

    if (startDate) {
      query.andWhere('register.transactionDate >= :startDate', { startDate });
    }

    if (endDate) {
      query.andWhere('register.transactionDate <= :endDate', { endDate });
    }

    const result = await query
      .select('SUM(register.income)', 'totalIncome')
      .addSelect('SUM(register.expense)', 'totalExpense')
      .addSelect('COUNT(*)', 'transactionCount')
      .getRawOne();

    const totalIncome = parseFloat(result.totalIncome) || 0;
    const totalExpense = parseFloat(result.totalExpense) || 0;

    return {
      totalIncome,
      totalExpense,
      netAmount: totalIncome - totalExpense,
      transactionCount: parseInt(result.transactionCount, 10) || 0,
    };
  }

  async getDailyTransactions(date: Date): Promise<MoneyRegister[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.moneyRegisterRepository
      .createQueryBuilder('register')
      .where('DATE(register.transactionDate) = DATE(:date)', { date })
      .orderBy('register.createdAt', 'ASC')
      .getMany();
  }

  private async calculateRunningBalance(registerType: RegisterType): Promise<number> {
    const result = await this.moneyRegisterRepository
      .createQueryBuilder('register')
      .select('SUM(register.income) - SUM(register.expense)', 'balance')
      .where('register.registerType = :registerType', { registerType })
      .getRawOne();

    return parseFloat(result.balance) || 0;
  }

  async findByRegisterType(registerType: RegisterType): Promise<MoneyRegister[]> {
    return this.moneyRegisterRepository.find({
      where: { registerType },
      order: { transactionDate: 'DESC', createdAt: 'DESC' },
    });
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<MoneyRegister[]> {
    return this.moneyRegisterRepository
      .createQueryBuilder('register')
      .where('register.transactionDate >= :startDate', { startDate })
      .andWhere('register.transactionDate <= :endDate', { endDate })
      .orderBy('register.transactionDate', 'DESC')
      .addOrderBy('register.createdAt', 'DESC')
      .getMany();
  }
}
