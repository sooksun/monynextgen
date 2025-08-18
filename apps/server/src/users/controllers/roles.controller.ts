import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RolesService } from '../services/roles.service';
import { CurrentUser } from '@auth/decorators/current-user.decorator';
import { Roles } from '@auth/decorators/roles.decorator';
import { RequirePermissions } from '@auth/decorators/permissions.decorator';
import { UserRole } from '@shared/types';

@ApiTags('Roles')
@Controller('roles')
@ApiBearerAuth('access-token')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.DIRECTOR)
  @RequirePermissions('roles:create')
  @ApiOperation({ summary: 'Create a new role' })
  @ApiResponse({
    status: 201,
    description: 'Role created successfully',
  })
  @ApiResponse({
    status: 409,
    description: 'Role name already exists',
  })
  async create(
    @Body() createRoleDto: any,
    @CurrentUser('id') createdBy: string,
  ) {
    return this.rolesService.create(createRoleDto, createdBy);
  }

  @Get()
  @RequirePermissions('roles:read')
  @ApiOperation({ summary: 'Get all roles' })
  @ApiResponse({
    status: 200,
    description: 'Roles retrieved successfully',
  })
  async findAll() {
    return this.rolesService.findAll();
  }

  @Get(':id')
  @RequirePermissions('roles:read')
  @ApiOperation({ summary: 'Get role by ID' })
  @ApiResponse({
    status: 200,
    description: 'Role retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Role not found',
  })
  async findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  @Put(':id')
  @RequirePermissions('roles:update')
  @ApiOperation({ summary: 'Update role' })
  @ApiResponse({
    status: 200,
    description: 'Role updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Role not found',
  })
  async update(
    @Param('id') id: string,
    @Body() updateRoleDto: any,
    @CurrentUser('id') updatedBy: string,
  ) {
    return this.rolesService.update(id, updateRoleDto, updatedBy);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.DIRECTOR)
  @RequirePermissions('roles:delete')
  @ApiOperation({ summary: 'Delete role' })
  @ApiResponse({
    status: 204,
    description: 'Role deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Role not found',
  })
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') deletedBy: string,
  ) {
    await this.rolesService.remove(id, deletedBy);
  }

  @Put(':id/permissions')
  @RequirePermissions('roles:update')
  @ApiOperation({ summary: 'Assign permissions to role' })
  @ApiResponse({
    status: 200,
    description: 'Permissions assigned successfully',
  })
  async assignPermissions(
    @Param('id') id: string,
    @Body() data: { permissionIds: string[] },
    @CurrentUser('id') updatedBy: string,
  ) {
    return this.rolesService.assignPermissions(id, data.permissionIds, updatedBy);
  }
}
