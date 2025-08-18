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
import { VendorService, CreateVendorDto, UpdateVendorDto } from '../services/vendor.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';

// Import enums for vendor
enum VendorStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive', 
  SUSPENDED = 'suspended',
  BLACKLISTED = 'blacklisted',
}

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    username: string;
    roles: string[];
  };
}

@Controller('procurement/vendors')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VendorController {
  constructor(private readonly vendorService: VendorService) {}

  @Post()
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR)
  async create(@Body() createVendorDto: CreateVendorDto, @Req() req: AuthenticatedRequest) {
    const vendor = await this.vendorService.create(createVendorDto, req.user.id);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Vendor created successfully',
      data: vendor,
    };
  }

  @Get()
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.FINANCE_OFFICER)
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    const result = await this.vendorService.findAll(
      parseInt(String(page), 10),
      parseInt(String(limit), 10),
      search,
      status,
    );
    
    return {
      statusCode: HttpStatus.OK,
      message: 'Vendors retrieved successfully',
      ...result,
    };
  }

  @Get('active')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.FINANCE_OFFICER, UserRole.PROJECT_OWNER)
  async getActiveVendors() {
    const vendors = await this.vendorService.getActiveVendors();
    return {
      statusCode: HttpStatus.OK,
      message: 'Active vendors retrieved successfully',
      data: vendors,
    };
  }

  @Get(':id')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.FINANCE_OFFICER)
  async findOne(@Param('id') id: string) {
    const vendor = await this.vendorService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Vendor retrieved successfully',
      data: vendor,
    };
  }

  @Patch(':id')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR)
  async update(
    @Param('id') id: string,
    @Body() updateVendorDto: UpdateVendorDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const vendor = await this.vendorService.update(id, updateVendorDto, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Vendor updated successfully',
      data: vendor,
    };
  }

  @Patch(':id/status')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR)
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: VendorStatus },
    @Req() req: AuthenticatedRequest,
  ) {
    const vendor = await this.vendorService.updateStatus(id, body.status, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Vendor status updated successfully',
      data: vendor,
    };
  }

  @Delete(':id')
  @Roles(UserRole.DIRECTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.vendorService.remove(id);
    return {
      statusCode: HttpStatus.NO_CONTENT,
      message: 'Vendor deleted successfully',
    };
  }

  @Get('tax-id/:taxId')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.FINANCE_OFFICER)
  async findByTaxId(@Param('taxId') taxId: string) {
    const vendor = await this.vendorService.findByTaxId(taxId);
    return {
      statusCode: HttpStatus.OK,
      message: vendor ? 'Vendor found' : 'Vendor not found',
      data: vendor,
    };
  }
}
