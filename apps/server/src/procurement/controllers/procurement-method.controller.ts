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
  ProcurementMethodService, 
  CreateProcurementMethodDto, 
  UpdateProcurementMethodDto 
} from '../services/procurement-method.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    username: string;
    roles: string[];
  };
}

@Controller('procurement/methods')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProcurementMethodController {
  constructor(private readonly procurementMethodService: ProcurementMethodService) {}

  @Post()
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR)
  async create(@Body() createDto: CreateProcurementMethodDto, @Req() req: AuthenticatedRequest) {
    const method = await this.procurementMethodService.create(createDto, req.user.id);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Procurement method created successfully',
      data: method,
    };
  }

  @Get()
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findAll() {
    const methods = await this.procurementMethodService.findAll();
    return {
      statusCode: HttpStatus.OK,
      message: 'Procurement methods retrieved successfully',
      data: methods,
    };
  }

  @Get('active')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findActive() {
    const methods = await this.procurementMethodService.findActive();
    return {
      statusCode: HttpStatus.OK,
      message: 'Active procurement methods retrieved successfully',
      data: methods,
    };
  }

  @Get('by-amount/:amount')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findByAmountRange(@Param('amount') amount: string) {
    const methods = await this.procurementMethodService.findByAmountRange(parseFloat(amount));
    return {
      statusCode: HttpStatus.OK,
      message: 'Applicable procurement methods retrieved successfully',
      data: methods,
    };
  }

  @Get(':id')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR, UserRole.PROJECT_OWNER)
  async findOne(@Param('id') id: string) {
    const method = await this.procurementMethodService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Procurement method retrieved successfully',
      data: method,
    };
  }

  @Patch(':id')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR)
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateProcurementMethodDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const method = await this.procurementMethodService.update(id, updateDto, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Procurement method updated successfully',
      data: method,
    };
  }

  @Patch(':id/status')
  @Roles(UserRole.PROCUREMENT_OFFICER, UserRole.DIRECTOR)
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
    @Req() req: AuthenticatedRequest,
  ) {
    const method = await this.procurementMethodService.updateStatus(id, body.isActive, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Procurement method status updated successfully',
      data: method,
    };
  }

  @Delete(':id')
  @Roles(UserRole.DIRECTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.procurementMethodService.remove(id);
    return {
      statusCode: HttpStatus.NO_CONTENT,
      message: 'Procurement method deleted successfully',
    };
  }

  @Post('seed')
  @Roles(UserRole.DIRECTOR)
  async seedDefaultMethods() {
    await this.procurementMethodService.seedDefaultMethods();
    return {
      statusCode: HttpStatus.OK,
      message: 'Default procurement methods seeded successfully',
    };
  }
}
