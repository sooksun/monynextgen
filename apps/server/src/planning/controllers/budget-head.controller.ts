import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { BudgetHeadService } from '../services/budget-head.service';
import { RequirePermissions } from '@auth/decorators/permissions.decorator';

@ApiTags('Budget Heads')
@Controller('budget-heads')
@ApiBearerAuth('access-token')
export class BudgetHeadController {
  constructor(private readonly budgetHeadService: BudgetHeadService) {}

  @Get()
  @RequirePermissions('planning:read')
  @ApiOperation({ summary: 'Get all budget heads' })
  @ApiResponse({
    status: 200,
    description: 'Budget heads retrieved successfully',
  })
  async findAll(@Query('fiscalYearId') fiscalYearId?: string) {
    if (fiscalYearId) {
      return this.budgetHeadService.findByFiscalYear(fiscalYearId);
    }
    return this.budgetHeadService.findAll();
  }

  @Get(':id')
  @RequirePermissions('planning:read')
  @ApiOperation({ summary: 'Get budget head by ID' })
  @ApiResponse({
    status: 200,
    description: 'Budget head retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Budget head not found',
  })
  async findOne(@Param('id') id: string) {
    return this.budgetHeadService.findOne(id);
  }
}
