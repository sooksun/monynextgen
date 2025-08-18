import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { InventoryItem } from './entities/inventory-item.entity';
import { InventoryLot } from './entities/inventory-lot.entity';
import { InventoryTransaction } from './entities/inventory-transaction.entity';
import { InventoryIssueRequest } from './entities/inventory-issue-request.entity';
import { InventoryIssueItem } from './entities/inventory-issue-item.entity';
import { InventoryAdjustment } from './entities/inventory-adjustment.entity';
import { InventoryAdjustmentItem } from './entities/inventory-adjustment-item.entity';

// Services
import { InventoryItemService } from './services/inventory-item.service';
import { InventoryTransactionService } from './services/inventory-transaction.service';

// Controllers
import { InventoryItemController } from './controllers/inventory-item.controller';
import { InventoryTransactionController } from './controllers/inventory-transaction.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InventoryItem,
      InventoryLot,
      InventoryTransaction,
      InventoryIssueRequest,
      InventoryIssueItem,
      InventoryAdjustment,
      InventoryAdjustmentItem,
    ]),
  ],
  controllers: [
    InventoryItemController,
    InventoryTransactionController,
  ],
  providers: [
    InventoryItemService,
    InventoryTransactionService,
  ],
  exports: [
    TypeOrmModule,
    InventoryItemService,
    InventoryTransactionService,
  ],
})
export class InventoryModule {}
