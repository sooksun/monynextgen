import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { DailyCashReport } from '../entities/daily-cash-report.entity';
import { MoneyRegister } from '../entities/money-register.entity';
import { FiscalYear } from '../../planning/entities/fiscal-year.entity';

enum RegisterType {
  BUDGET_FUND = 'budget_fund',
  NON_BUDGET_FUND = 'non_budget_fund',
  DEPOSIT_FUND = 'deposit_fund',
  DOCUMENTS_CASH = 'documents_cash',
  REVENUE_REMITTANCE = 'revenue_remittance',
}

@Injectable()
export class DailyCashReportService {
  constructor(
    @InjectRepository(DailyCashReport)
    private readonly dailyCashReportRepository: Repository<DailyCashReport>,
    @InjectRepository(MoneyRegister)
    private readonly moneyRegisterRepository: Repository<MoneyRegister>,
    @InjectRepository(FiscalYear)
    private readonly fiscalYearRepository: Repository<FiscalYear>,
  ) {}

  async generateForDate(date: Date, userId: string, notes?: string): Promise<DailyCashReport> {
    const { startOfDay, endOfDay } = this.getDayBounds(date);

    const fiscalYear = await this.findFiscalYearForDate(startOfDay);
    if (!fiscalYear) {
      throw new BadRequestException('Fiscal year not found for the specified date');
    }

    const existing = await this.dailyCashReportRepository.findOne({ where: { reportDate: startOfDay } });
    if (existing?.isFinalized) {
      throw new BadRequestException('Daily cash report already finalized for this date');
    }

    // Compute opening balances per register type
    const openingByType = await this.computeOpeningBalancesByType(startOfDay);

    // Compute today income/expense per type
    const todaysByType = await this.computeTodaysTotalsByType(startOfDay, endOfDay);

    const report = existing ?? this.dailyCashReportRepository.create({
      reportDate: startOfDay,
      fiscalYearId: fiscalYear.id,
      createdBy: userId,
    });

    // Budget Fund
    report.budgetFundOpeningBalance = openingByType[RegisterType.BUDGET_FUND] ?? 0;
    report.budgetFundIncome = todaysByType[RegisterType.BUDGET_FUND]?.income ?? 0;
    report.budgetFundExpense = todaysByType[RegisterType.BUDGET_FUND]?.expense ?? 0;
    report.budgetFundClosingBalance = report.budgetFundOpeningBalance + report.budgetFundIncome - report.budgetFundExpense;

    // Non-Budget Fund
    report.nonBudgetFundOpeningBalance = openingByType[RegisterType.NON_BUDGET_FUND] ?? 0;
    report.nonBudgetFundIncome = todaysByType[RegisterType.NON_BUDGET_FUND]?.income ?? 0;
    report.nonBudgetFundExpense = todaysByType[RegisterType.NON_BUDGET_FUND]?.expense ?? 0;
    report.nonBudgetFundClosingBalance = report.nonBudgetFundOpeningBalance + report.nonBudgetFundIncome - report.nonBudgetFundExpense;

    // Deposit Fund
    report.depositFundOpeningBalance = openingByType[RegisterType.DEPOSIT_FUND] ?? 0;
    report.depositFundIncome = todaysByType[RegisterType.DEPOSIT_FUND]?.income ?? 0;
    report.depositFundExpense = todaysByType[RegisterType.DEPOSIT_FUND]?.expense ?? 0;
    report.depositFundClosingBalance = report.depositFundOpeningBalance + report.depositFundIncome - report.depositFundExpense;

    // Documents Representing Cash
    report.documentsCashOpeningBalance = openingByType[RegisterType.DOCUMENTS_CASH] ?? 0;
    report.documentsCashIncome = todaysByType[RegisterType.DOCUMENTS_CASH]?.income ?? 0;
    report.documentsCashExpense = todaysByType[RegisterType.DOCUMENTS_CASH]?.expense ?? 0;
    report.documentsCashClosingBalance = report.documentsCashOpeningBalance + report.documentsCashIncome - report.documentsCashExpense;

    // Revenue Remittance
    report.revenueRemittanceOpeningBalance = openingByType[RegisterType.REVENUE_REMITTANCE] ?? 0;
    report.revenueRemittanceIncome = todaysByType[RegisterType.REVENUE_REMITTANCE]?.income ?? 0;
    report.revenueRemittanceExpense = todaysByType[RegisterType.REVENUE_REMITTANCE]?.expense ?? 0;
    report.revenueRemittanceClosingBalance = report.revenueRemittanceOpeningBalance + report.revenueRemittanceIncome - report.revenueRemittanceExpense;

    // Totals
    report.totalOpeningBalance =
      report.budgetFundOpeningBalance +
      report.nonBudgetFundOpeningBalance +
      report.depositFundOpeningBalance +
      report.documentsCashOpeningBalance +
      report.revenueRemittanceOpeningBalance;

    report.totalIncome =
      report.budgetFundIncome +
      report.nonBudgetFundIncome +
      report.depositFundIncome +
      report.documentsCashIncome +
      report.revenueRemittanceIncome;

    report.totalExpense =
      report.budgetFundExpense +
      report.nonBudgetFundExpense +
      report.depositFundExpense +
      report.documentsCashExpense +
      report.revenueRemittanceExpense;

    report.totalClosingBalance =
      report.budgetFundClosingBalance +
      report.nonBudgetFundClosingBalance +
      report.depositFundClosingBalance +
      report.documentsCashClosingBalance +
      report.revenueRemittanceClosingBalance;

    report.notes = notes ?? report.notes;
    report.updatedBy = userId;

    return this.dailyCashReportRepository.save(report);
  }

  async finalizeReport(id: string, userId: string, notes?: string): Promise<DailyCashReport> {
    const report = await this.dailyCashReportRepository.findOne({ where: { id } });
    if (!report) throw new NotFoundException('Daily cash report not found');
    if (report.isFinalized) throw new BadRequestException('Report already finalized');

    report.isFinalized = true;
    report.finalizedBy = userId;
    report.finalizedDate = new Date();
    if (notes) report.notes = notes;

    await this.dailyCashReportRepository.save(report);
    return report;
  }

  async getByDate(date: Date): Promise<DailyCashReport | null> {
    const { startOfDay } = this.getDayBounds(date);
    return this.dailyCashReportRepository.findOne({ where: { reportDate: startOfDay } });
  }

  async findAll(page = 1, limit = 10, startDate?: Date, endDate?: Date): Promise<{
    data: DailyCashReport[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const where = startDate && endDate ? { reportDate: Between(startDate, endDate) } : {};
    const [data, total] = await this.dailyCashReportRepository.findAndCount({
      where,
      order: { reportDate: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  private async computeOpeningBalancesByType(dayStart: Date): Promise<Record<RegisterType, number>> {
    const qb = this.moneyRegisterRepository
      .createQueryBuilder('r')
      .select('r.registerType', 'registerType')
      .addSelect('COALESCE(SUM(r.income) - SUM(r.expense), 0)', 'balance')
      .where('r.transactionDate < :dayStart', { dayStart })
      .groupBy('r.registerType');

    const rows = await qb.getRawMany<{ registerType: RegisterType; balance: string }>();
    const output: Record<RegisterType, number> = {
      [RegisterType.BUDGET_FUND]: 0,
      [RegisterType.NON_BUDGET_FUND]: 0,
      [RegisterType.DEPOSIT_FUND]: 0,
      [RegisterType.DOCUMENTS_CASH]: 0,
      [RegisterType.REVENUE_REMITTANCE]: 0,
    };
    for (const row of rows) {
      output[row.registerType] = parseFloat(row.balance) || 0;
    }
    return output;
  }

  private async computeTodaysTotalsByType(dayStart: Date, dayEnd: Date): Promise<Record<RegisterType, { income: number; expense: number }>> {
    const qb = this.moneyRegisterRepository
      .createQueryBuilder('r')
      .select('r.registerType', 'registerType')
      .addSelect('COALESCE(SUM(r.income), 0)', 'income')
      .addSelect('COALESCE(SUM(r.expense), 0)', 'expense')
      .where('r.transactionDate >= :dayStart', { dayStart })
      .andWhere('r.transactionDate <= :dayEnd', { dayEnd })
      .groupBy('r.registerType');

    const rows = await qb.getRawMany<{ registerType: RegisterType; income: string; expense: string }>();
    const output: Record<RegisterType, { income: number; expense: number }> = {
      [RegisterType.BUDGET_FUND]: { income: 0, expense: 0 },
      [RegisterType.NON_BUDGET_FUND]: { income: 0, expense: 0 },
      [RegisterType.DEPOSIT_FUND]: { income: 0, expense: 0 },
      [RegisterType.DOCUMENTS_CASH]: { income: 0, expense: 0 },
      [RegisterType.REVENUE_REMITTANCE]: { income: 0, expense: 0 },
    };
    for (const row of rows) {
      output[row.registerType] = {
        income: parseFloat(row.income) || 0,
        expense: parseFloat(row.expense) || 0,
      };
    }
    return output;
  }

  private async findFiscalYearForDate(date: Date): Promise<FiscalYear | null> {
    return this.fiscalYearRepository.findOne({
      where: {
        startDate: LessThanOrEqual(date),
        endDate: MoreThanOrEqual(date),
      },
    });
  }

  private getDayBounds(date: Date): { startOfDay: Date; endOfDay: Date } {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    return { startOfDay, endOfDay };
  }
}

