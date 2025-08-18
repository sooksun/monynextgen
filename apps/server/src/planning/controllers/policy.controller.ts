import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PolicyService } from '../services/policy.service';
import { RequirePermissions } from '@auth/decorators/permissions.decorator';

@ApiTags('Policies')
@Controller('policies')
@ApiBearerAuth('access-token')
export class PolicyController {
  constructor(private readonly policyService: PolicyService) {}

  @Get()
  @RequirePermissions('planning:read')
  @ApiOperation({ summary: 'Get all policies' })
  @ApiResponse({
    status: 200,
    description: 'Policies retrieved successfully',
  })
  async findAll(@Query('fiscalYearId') fiscalYearId?: string) {
    if (fiscalYearId) {
      return this.policyService.findByFiscalYear(fiscalYearId);
    }
    return this.policyService.findAll();
  }

  @Get(':id')
  @RequirePermissions('planning:read')
  @ApiOperation({ summary: 'Get policy by ID' })
  @ApiResponse({
    status: 200,
    description: 'Policy retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Policy not found',
  })
  async findOne(@Param('id') id: string) {
    return this.policyService.findOne(id);
  }
}
