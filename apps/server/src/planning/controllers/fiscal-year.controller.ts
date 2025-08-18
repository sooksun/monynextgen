import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { FiscalYearService } from '../services/fiscal-year.service';
import { RequirePermissions } from '@auth/decorators/permissions.decorator';

@ApiTags('Fiscal Years')
@Controller('fiscal-years')
@ApiBearerAuth('access-token')
export class FiscalYearController {
  constructor(private readonly fiscalYearService: FiscalYearService) {}

  @Get()
  @RequirePermissions('planning:read')
  @ApiOperation({ summary: 'Get all fiscal years' })
  @ApiResponse({
    status: 200,
    description: 'Fiscal years retrieved successfully',
  })
  async findAll() {
    return this.fiscalYearService.findAll();
  }

  @Get('current')
  @RequirePermissions('planning:read')
  @ApiOperation({ summary: 'Get current fiscal year' })
  @ApiResponse({
    status: 200,
    description: 'Current fiscal year retrieved successfully',
  })
  async getCurrentFiscalYear() {
    return this.fiscalYearService.getCurrentFiscalYear();
  }

  @Get(':id')
  @RequirePermissions('planning:read')
  @ApiOperation({ summary: 'Get fiscal year by ID' })
  @ApiResponse({
    status: 200,
    description: 'Fiscal year retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Fiscal year not found',
  })
  async findOne(@Param('id') id: string) {
    return this.fiscalYearService.findOne(id);
  }
}
