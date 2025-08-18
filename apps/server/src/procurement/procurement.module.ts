import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { Vendor } from './entities/vendor.entity';
import { ProcurementMethod } from './entities/procurement-method.entity';
import { PurchaseRequest } from './entities/purchase-request.entity';
import { PRItem } from './entities/pr-item.entity';
import { Contract } from './entities/contract.entity';
import { ContractItem } from './entities/contract-item.entity';
import { GoodsReceipt } from './entities/goods-receipt.entity';
import { GRItem } from './entities/gr-item.entity';

// Services
import { VendorService } from './services/vendor.service';
import { ProcurementMethodService } from './services/procurement-method.service';
import { PurchaseRequestService } from './services/purchase-request.service';

// Controllers
import { VendorController } from './controllers/vendor.controller';
import { ProcurementMethodController } from './controllers/procurement-method.controller';
import { PurchaseRequestController } from './controllers/purchase-request.controller';

// Import planning entities for dependencies
import { Project } from '../planning/entities/project.entity';
import { ProjectBudget } from '../planning/entities/project-budget.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Vendor,
      ProcurementMethod,
      PurchaseRequest,
      PRItem,
      Contract,
      ContractItem,
      GoodsReceipt,
      GRItem,
      // Planning entities (for dependencies)
      Project,
      ProjectBudget,
    ]),
  ],
  controllers: [
    VendorController,
    ProcurementMethodController,
    PurchaseRequestController,
  ],
  providers: [
    VendorService,
    ProcurementMethodService,
    PurchaseRequestService,
  ],
  exports: [
    TypeOrmModule,
    VendorService,
    ProcurementMethodService,
    PurchaseRequestService,
  ],
})
export class ProcurementModule {}
