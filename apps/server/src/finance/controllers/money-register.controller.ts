import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Req,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { MoneyRegisterService, CreateMoneyRegisterDto, UpdateMoneyRegisterDto } from '../services/money-register.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';

enum RegisterType {
  BUDGET_FUND = 'budget_fund',
  NON_BUDGET_FUND = 'non_budget_fund',
  DEPOSIT_FUND = 'deposit_fund',
  DOCUMENTS_CASH = 'documents_cash',
  REVENUE_REMITTANCE = 'revenue_remittance',
}

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    username: string;
    roles: string[];
  };
}

@Controller('finance/money-registers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MoneyRegisterController {
  constructor(private readonly moneyRegisterService: MoneyRegisterService) {}

  @Post()
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async create(@Body() createDto: CreateMoneyRegisterDto, @Req() req: AuthenticatedRequest) {
    const entry = await this.moneyRegisterService.create(createDto, req.user.id);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Money register entry created successfully',
      data: entry,
    };
  }

  @Get()
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('registerType') registerType?: RegisterType,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('search') search?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    const result = await this.moneyRegisterService.findAll(
      parseInt(String(page), 10),
      parseInt(String(limit), 10),
      registerType,
      start,
      end,
      search,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'Money register entries retrieved successfully',
      ...result,
    };
  }

  @Get('balances')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async getBalancesByType() {
    const data = await this.moneyRegisterService.getBalancesByType();
    return {
      statusCode: HttpStatus.OK,
      message: 'Balances retrieved successfully',
      data,
    };
  }

  @Get(':id')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async findOne(@Param('id') id: string) {
    const entry = await this.moneyRegisterService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Money register entry retrieved successfully',
      data: entry,
    };
  }

  @Patch(':id')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateMoneyRegisterDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const entry = await this.moneyRegisterService.update(id, updateDto, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Money register entry updated successfully',
      data: entry,
    };
  }

  @Delete(':id')
  @Roles(UserRole.DIRECTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.moneyRegisterService.remove(id);
    return {
      statusCode: HttpStatus.NO_CONTENT,
      message: 'Money register entry deleted successfully',
    };
  }
}

