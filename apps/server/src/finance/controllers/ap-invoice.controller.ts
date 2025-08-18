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
  APInvoiceService, 
  CreateAPInvoiceDto, 
  UpdateAPInvoiceDto 
} from '../services/ap-invoice.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';

// Import enums
enum InvoiceStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  VERIFIED = 'verified',
  APPROVED = 'approved',
  PAID = 'paid',
  PARTIALLY_PAID = 'partially_paid',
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

@Controller('finance/ap-invoices')
@UseGuards(JwtAuthGuard, RolesGuard)
export class APInvoiceController {
  constructor(private readonly apInvoiceService: APInvoiceService) {}

  @Post()
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async create(@Body() createDto: CreateAPInvoiceDto, @Req() req: AuthenticatedRequest) {
    const invoice = await this.apInvoiceService.create(createDto, req.user.id);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'AP Invoice created successfully',
      data: invoice,
    };
  }

  @Get()
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR, UserRole.PROCUREMENT_OFFICER)
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('status') status?: InvoiceStatus,
    @Query('vendorId') vendorId?: string,
    @Query('contractId') contractId?: string,
    @Query('startDate') startDate?: Date,
    @Query('endDate') endDate?: Date,
  ) {
    const result = await this.apInvoiceService.findAll(
      parseInt(String(page), 10),
      parseInt(String(limit), 10),
      search,
      status,
      vendorId,
      contractId,
      startDate,
      endDate
    );
    
    return {
      statusCode: HttpStatus.OK,
      message: 'AP Invoices retrieved successfully',
      ...result,
    };
  }

  @Get('status-summary')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async getStatusSummary() {
    const summary = await this.apInvoiceService.getStatusSummary();
    return {
      statusCode: HttpStatus.OK,
      message: 'Invoice status summary retrieved successfully',
      data: summary,
    };
  }

  @Get('amount-summary')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async getAmountSummary() {
    const summary = await this.apInvoiceService.getTotalAmountsByStatus();
    return {
      statusCode: HttpStatus.OK,
      message: 'Invoice amount summary retrieved successfully',
      data: summary,
    };
  }

  @Get('contract/:contractId')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR, UserRole.PROCUREMENT_OFFICER)
  async findByContract(@Param('contractId') contractId: string) {
    const invoices = await this.apInvoiceService.findByContract(contractId);
    return {
      statusCode: HttpStatus.OK,
      message: 'Contract invoices retrieved successfully',
      data: invoices,
    };
  }

  @Get('vendor/:vendorId')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async findByVendor(@Param('vendorId') vendorId: string) {
    const invoices = await this.apInvoiceService.findByVendor(vendorId);
    return {
      statusCode: HttpStatus.OK,
      message: 'Vendor invoices retrieved successfully',
      data: invoices,
    };
  }

  @Get(':id')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR, UserRole.PROCUREMENT_OFFICER)
  async findOne(@Param('id') id: string) {
    const invoice = await this.apInvoiceService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'AP Invoice retrieved successfully',
      data: invoice,
    };
  }

  @Patch(':id')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateAPInvoiceDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const invoice = await this.apInvoiceService.update(id, updateDto, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'AP Invoice updated successfully',
      data: invoice,
    };
  }

  @Patch(':id/status')
  @Roles(UserRole.FINANCE_OFFICER, UserRole.DIRECTOR)
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: InvoiceStatus; notes?: string },
    @Req() req: AuthenticatedRequest,
  ) {
    const invoice = await this.apInvoiceService.updateStatus(id, body.status, req.user.id, body.notes);
    return {
      statusCode: HttpStatus.OK,
      message: 'Invoice status updated successfully',
      data: invoice,
    };
  }

  @Delete(':id')
  @Roles(UserRole.DIRECTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.apInvoiceService.remove(id);
    return {
      statusCode: HttpStatus.NO_CONTENT,
      message: 'AP Invoice deleted successfully',
    };
  }
}
