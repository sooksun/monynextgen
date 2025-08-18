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
import { 
  PaymentService, 
  CreatePaymentDto, 
  UpdatePaymentDto 
} from '../services/payment.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';

// Import enums
enum PaymentMethod {
  CHEQUE = 'cheque',
  TRANSFER = 'transfer',
  CASH = 'cash',
  OTHER = 'other',
}

enum PaymentStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  PROCESSED = 'processed',
  POSTED = 'posted',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    username: string;
    roles: string[];
  };
}

@Controller('finance/payments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async create(@Body() createDto: CreatePaymentDto, @Req() req: AuthenticatedRequest) {
    const payment = await this.paymentService.create(createDto, req.user.id);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Payment created successfully',
      data: payment,
    };
  }

  @Get()
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('status') status?: PaymentStatus,
    @Query('paymentMethod') paymentMethod?: PaymentMethod,
    @Query('invoiceId') invoiceId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    const result = await this.paymentService.findAll(
      parseInt(String(page), 10),
      parseInt(String(limit), 10),
      search,
      status,
      paymentMethod,
      invoiceId,
      start,
      end
    );
    
    return {
      statusCode: HttpStatus.OK,
      message: 'Payments retrieved successfully',
      ...result,
    };
  }

  @Get('status-summary')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async getStatusSummary() {
    const summary = await this.paymentService.getStatusSummary();
    return {
      statusCode: HttpStatus.OK,
      message: 'Payment status summary retrieved successfully',
      data: summary,
    };
  }

  @Get('amount-summary')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async getAmountSummary() {
    const summary = await this.paymentService.getTotalAmountsByStatus();
    return {
      statusCode: HttpStatus.OK,
      message: 'Payment amount summary retrieved successfully',
      data: summary,
    };
  }

  @Get(':id')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findOne(@Param('id') id: string) {
    const payment = await this.paymentService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Payment retrieved successfully',
      data: payment,
    };
  }

  @Patch(':id')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdatePaymentDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const payment = await this.paymentService.update(id, updateDto, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Payment updated successfully',
      data: payment,
    };
  }

  @Patch(':id/status')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: PaymentStatus; notes?: string },
    @Req() req: AuthenticatedRequest,
  ) {
    const payment = await this.paymentService.updateStatus(id, body.status, req.user.id, body.notes);
    return {
      statusCode: HttpStatus.OK,
      message: 'Payment status updated successfully',
      data: payment,
    };
  }

  @Delete(':id')
  @Roles(UserRole.DIRECTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.paymentService.remove(id);
    return {
      statusCode: HttpStatus.NO_CONTENT,
      message: 'Payment deleted successfully',
    };
  }

  @Get('invoice/:invoiceId')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findByInvoice(@Param('invoiceId') invoiceId: string) {
    const payments = await this.paymentService.findByInvoice(invoiceId);
    return {
      statusCode: HttpStatus.OK,
      message: 'Invoice payments retrieved successfully',
      data: payments,
    };
  }
}
