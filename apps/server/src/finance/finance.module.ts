import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { APInvoice } from './entities/ap-invoice.entity';
import { Payment } from './entities/payment.entity';
import { MoneyRegister } from './entities/money-register.entity';
import { DailyCashReport } from './entities/daily-cash-report.entity';
import { BudgetAllocation } from './entities/budget-allocation.entity';

// External entities
import { Contract } from '../procurement/entities/contract.entity';
import { Vendor } from '../procurement/entities/vendor.entity';
import { GoodsReceipt } from '../procurement/entities/goods-receipt.entity';
import { ProjectBudget } from '../planning/entities/project-budget.entity';
import { FiscalYear } from '../planning/entities/fiscal-year.entity';

// Services
import { APInvoiceService } from './services/ap-invoice.service';
import { PaymentService } from './services/payment.service';
import { MoneyRegisterService } from './services/money-register.service';
import { DailyCashReportService } from './services/daily-cash-report.service';

// Controllers
import { APInvoiceController } from './controllers/ap-invoice.controller';
import { PaymentController } from './controllers/payment.controller';
import { MoneyRegisterController } from './controllers/money-register.controller';
import { DailyCashReportController } from './controllers/daily-cash-report.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      APInvoice,
      Payment,
      MoneyRegister,
      DailyCashReport,
      BudgetAllocation,
      // External entities
      Contract,
      Vendor,
      GoodsReceipt,
      ProjectBudget,
      FiscalYear,
    ]),
  ],
  controllers: [
    APInvoiceController,
    PaymentController,
    MoneyRegisterController,
    DailyCashReportController,
  ],
  providers: [
    APInvoiceService,
    PaymentService,
    MoneyRegisterService,
    DailyCashReportService,
  ],
  exports: [
    TypeOrmModule,
    APInvoiceService,
    PaymentService,
    MoneyRegisterService,
    DailyCashReportService,
  ],
})
export class FinanceModule {}
