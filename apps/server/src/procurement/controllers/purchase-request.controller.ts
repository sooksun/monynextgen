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
  PurchaseRequestService, 
  CreatePurchaseRequestDto, 
  UpdatePurchaseRequestDto 
} from '../services/purchase-request.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';

// Import enums
enum PRStatus {
  DRAFT = 'draft',
  BUDGET_CHECK = 'budget_check',
  PLANNING_APPROVED = 'planning_approved',
  PROCUREMENT_PROCESSING = 'procurement_processing',
  AWARDED = 'awarded',
  CLOSED = 'closed',
  CANCELLED = 'cancelled',
}

enum PRUrgency {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    username: string;
    roles: string[];
  };
}

@Controller('procurement/purchase-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PurchaseRequestController {
  constructor(private readonly purchaseRequestService: PurchaseRequestService) {}

  @Post()
  @Roles(UserRole.PROJECT_OWNER, UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR)
  async create(@Body() createDto: CreatePurchaseRequestDto, @Req() req: AuthenticatedRequest) {
    const pr = await this.purchaseRequestService.create(createDto, req.user.id);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Purchase request created successfully',
      data: pr,
    };
  }

  @Get()
  @Roles(UserRole.PROJECT_OWNER, UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.POLICY_PLANNER)
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('status') status?: PRStatus,
    @Query('projectId') projectId?: string,
    @Query('urgency') urgency?: PRUrgency,
  ) {
    const result = await this.purchaseRequestService.findAll(
      parseInt(String(page), 10),
      parseInt(String(limit), 10),
      search,
      status,
      projectId,
      urgency,
    );
    
    return {
      statusCode: HttpStatus.OK,
      message: 'Purchase requests retrieved successfully',
      ...result,
    };
  }

  @Get('status-summary')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.POLICY_PLANNER)
  async getStatusSummary() {
    const summary = await this.purchaseRequestService.getStatusSummary();
    return {
      statusCode: HttpStatus.OK,
      message: 'Status summary retrieved successfully',
      data: summary,
    };
  }

  @Get('project/:projectId')
  @Roles(UserRole.PROJECT_OWNER, UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR)
  async findByProject(@Param('projectId') projectId: string) {
    const prs = await this.purchaseRequestService.findByProject(projectId);
    return {
      statusCode: HttpStatus.OK,
      message: 'Project purchase requests retrieved successfully',
      data: prs,
    };
  }

  @Get(':id')
  @Roles(UserRole.PROJECT_OWNER, UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.POLICY_PLANNER)
  async findOne(@Param('id') id: string) {
    const pr = await this.purchaseRequestService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Purchase request retrieved successfully',
      data: pr,
    };
  }

  @Patch(':id')
  @Roles(UserRole.PROJECT_OWNER, UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR)
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdatePurchaseRequestDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const pr = await this.purchaseRequestService.update(id, updateDto, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Purchase request updated successfully',
      data: pr,
    };
  }

  @Patch(':id/status')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.POLICY_PLANNER)
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: PRStatus; notes?: string },
    @Req() req: AuthenticatedRequest,
  ) {
    const pr = await this.purchaseRequestService.updateStatus(id, body.status, req.user.id, body.notes);
    return {
      statusCode: HttpStatus.OK,
      message: 'Purchase request status updated successfully',
      data: pr,
    };
  }

  @Delete(':id')
  @Roles(UserRole.PROJECT_OWNER, UserRole.DIRECTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.purchaseRequestService.remove(id);
    return {
      statusCode: HttpStatus.NO_CONTENT,
      message: 'Purchase request deleted successfully',
    };
  }
}
