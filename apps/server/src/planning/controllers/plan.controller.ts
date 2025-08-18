import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PlanService } from '../services/plan.service';
import { RequirePermissions } from '@auth/decorators/permissions.decorator';

@ApiTags('Plans')
@Controller('plans')
@ApiBearerAuth('access-token')
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  @Get()
  @RequirePermissions('planning:read')
  @ApiOperation({ summary: 'Get all plans' })
  @ApiResponse({
    status: 200,
    description: 'Plans retrieved successfully',
  })
  async findAll(@Query('policyId') policyId?: string) {
    if (policyId) {
      return this.planService.findByPolicy(policyId);
    }
    return this.planService.findAll();
  }

  @Get(':id')
  @RequirePermissions('planning:read')
  @ApiOperation({ summary: 'Get plan by ID' })
  @ApiResponse({
    status: 200,
    description: 'Plan retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Plan not found',
  })
  async findOne(@Param('id') id: string) {
    return this.planService.findOne(id);
  }
}
