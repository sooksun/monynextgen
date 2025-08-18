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

// Services
import { APInvoiceService } from './services/ap-invoice.service';
import { PaymentService } from './services/payment.service';
import { MoneyRegisterService } from './services/money-register.service';

// Controllers
import { APInvoiceController } from './controllers/ap-invoice.controller';
import { PaymentController } from './controllers/payment.controller';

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
    ]),
  ],
  controllers: [
    APInvoiceController,
    PaymentController,
  ],
  providers: [
    APInvoiceService,
    PaymentService,
    MoneyRegisterService,
  ],
  exports: [
    TypeOrmModule,
    APInvoiceService,
    PaymentService,
    MoneyRegisterService,
  ],
})
export class FinanceModule {}
