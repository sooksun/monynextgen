import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  HttpStatus,
} from '@nestjs/common';
import { 
  InventoryTransactionService, 
  CreateTransactionDto 
} from '../services/inventory-transaction.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';

// Import enums
enum TransactionType {
  RECEIVE = 'receive',
  ISSUE = 'issue',
  ADJUST = 'adjust',
  TRANSFER = 'transfer',
  RETURN = 'return',
}

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    username: string;
    roles: string[];
  };
}

@Controller('inventory/transactions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryTransactionController {
  constructor(private readonly transactionService: InventoryTransactionService) {}

  @Post('receive')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR)
  async createReceive(@Body() createDto: CreateTransactionDto, @Req() req: AuthenticatedRequest) {
    createDto.transactionType = TransactionType.RECEIVE;
    const transaction = await this.transactionService.createReceiveTransaction(createDto, req.user.id);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Receive transaction created successfully',
      data: transaction,
    };
  }

  @Post('issue')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR)
  async createIssue(@Body() createDto: CreateTransactionDto, @Req() req: AuthenticatedRequest) {
    createDto.transactionType = TransactionType.ISSUE;
    const transaction = await this.transactionService.createIssueTransaction(createDto, req.user.id);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Issue transaction created successfully',
      data: transaction,
    };
  }

  @Post('adjust')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR)
  async createAdjustment(@Body() createDto: CreateTransactionDto, @Req() req: AuthenticatedRequest) {
    createDto.transactionType = TransactionType.ADJUST;
    const transaction = await this.transactionService.createAdjustmentTransaction(createDto, req.user.id);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Adjustment transaction created successfully',
      data: transaction,
    };
  }

  @Get()
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('itemId') itemId?: string,
    @Query('transactionType') transactionType?: TransactionType,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    const result = await this.transactionService.findAll(
      parseInt(String(page), 10),
      parseInt(String(limit), 10),
      itemId,
      transactionType,
      start,
      end
    );
    
    return {
      statusCode: HttpStatus.OK,
      message: 'Transactions retrieved successfully',
      ...result,
    };
  }

  @Get(':id')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findOne(@Param('id') id: string) {
    const transaction = await this.transactionService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Transaction retrieved successfully',
      data: transaction,
    };
  }

  @Get('item/:itemId')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findByItem(@Param('itemId') itemId: string) {
    const transactions = await this.transactionService.getTransactionsByItem(itemId);
    return {
      statusCode: HttpStatus.OK,
      message: 'Item transactions retrieved successfully',
      data: transactions,
    };
  }

  @Get('movement/:itemId')
  @Roles(UserRole.INVENTORY_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async getMovementSummary(
    @Param('itemId') itemId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    const summary = await this.transactionService.getMovementSummary(itemId, start, end);
    return {
      statusCode: HttpStatus.OK,
      message: 'Movement summary retrieved successfully',
      data: summary,
    };
  }
}
