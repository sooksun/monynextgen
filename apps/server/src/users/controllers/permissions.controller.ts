import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PermissionsService } from '../services/permissions.service';
import { CurrentUser } from '@auth/decorators/current-user.decorator';
import { Roles } from '@auth/decorators/roles.decorator';
import { RequirePermissions } from '@auth/decorators/permissions.decorator';
import { UserRole } from '@shared/types';

@ApiTags('Permissions')
@Controller('permissions')
@ApiBearerAuth('access-token')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.DIRECTOR)
  @RequirePermissions('permissions:create')
  @ApiOperation({ summary: 'Create a new permission' })
  @ApiResponse({
    status: 201,
    description: 'Permission created successfully',
  })
  @ApiResponse({
    status: 409,
    description: 'Permission name already exists',
  })
  async create(
    @Body() createPermissionDto: any,
    @CurrentUser('id') createdBy: string,
  ) {
    return this.permissionsService.create(createPermissionDto, createdBy);
  }

  @Get()
  @RequirePermissions('permissions:read')
  @ApiOperation({ summary: 'Get all permissions' })
  @ApiResponse({
    status: 200,
    description: 'Permissions retrieved successfully',
  })
  async findAll(@Query('module') module?: string) {
    if (module) {
      return this.permissionsService.findByModule(module);
    }
    return this.permissionsService.findAll();
  }

  @Get(':id')
  @RequirePermissions('permissions:read')
  @ApiOperation({ summary: 'Get permission by ID' })
  @ApiResponse({
    status: 200,
    description: 'Permission retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Permission not found',
  })
  async findOne(@Param('id') id: string) {
    return this.permissionsService.findOne(id);
  }

  @Put(':id')
  @RequirePermissions('permissions:update')
  @ApiOperation({ summary: 'Update permission' })
  @ApiResponse({
    status: 200,
    description: 'Permission updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Permission not found',
  })
  async update(
    @Param('id') id: string,
    @Body() updatePermissionDto: any,
    @CurrentUser('id') updatedBy: string,
  ) {
    return this.permissionsService.update(id, updatePermissionDto, updatedBy);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.DIRECTOR)
  @RequirePermissions('permissions:delete')
  @ApiOperation({ summary: 'Delete permission' })
  @ApiResponse({
    status: 204,
    description: 'Permission deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Permission not found',
  })
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') deletedBy: string,
  ) {
    await this.permissionsService.remove(id, deletedBy);
  }

  @Post('seed')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.DIRECTOR)
  @ApiOperation({ summary: 'Seed default permissions' })
  @ApiResponse({
    status: 200,
    description: 'Default permissions seeded successfully',
  })
  async seedDefaultPermissions() {
    await this.permissionsService.seedDefaultPermissions();
    return { message: 'Default permissions seeded successfully' };
  }
}
