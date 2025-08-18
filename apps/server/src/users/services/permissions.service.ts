import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from '../entities/permission.entity';
import { AuditService } from '@common/services/audit.service';

interface CreatePermissionDto {
  name: string;
  displayName: string;
  description?: string;
  module: string;
  action: string;
  resource?: string;
}

interface UpdatePermissionDto {
  name?: string;
  displayName?: string;
  description?: string;
  module?: string;
  action?: string;
  resource?: string;
  isActive?: boolean;
}

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    private auditService: AuditService,
  ) {}

  async create(createPermissionDto: CreatePermissionDto, createdBy: string): Promise<Permission> {
    // Check if permission name already exists
    const existingPermission = await this.permissionRepository.findOne({
      where: { name: createPermissionDto.name },
    });

    if (existingPermission) {
      throw new ConflictException('Permission name already exists');
    }

    // Create permission
    const permission = this.permissionRepository.create({
      ...createPermissionDto,
      createdBy,
    });

    const savedPermission = await this.permissionRepository.save(permission);

    // Log audit
    await this.auditService.logAction({
      module: 'users',
      action: 'create',
      recordId: savedPermission.id,
      recordType: 'permission',
      newData: {
        name: savedPermission.name,
        displayName: savedPermission.displayName,
        module: savedPermission.module,
        action: savedPermission.action,
      },
      userId: createdBy,
    });

    return savedPermission;
  }

  async findAll(): Promise<Permission[]> {
    return this.permissionRepository.find({
      order: { module: 'ASC', action: 'ASC' },
    });
  }

  async findByModule(module: string): Promise<Permission[]> {
    return this.permissionRepository.find({
      where: { module, isActive: true },
      order: { action: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Permission> {
    const permission = await this.permissionRepository.findOne({
      where: { id },
      relations: ['roles'],
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return permission;
  }

  async findByName(name: string): Promise<Permission | null> {
    return this.permissionRepository.findOne({
      where: { name },
    });
  }

  async update(
    id: string,
    updatePermissionDto: UpdatePermissionDto,
    updatedBy: string,
  ): Promise<Permission> {
    const permission = await this.findOne(id);
    const oldData = { ...permission };

    // Check for name conflict if updating name
    if (updatePermissionDto.name && updatePermissionDto.name !== permission.name) {
      const existingPermission = await this.permissionRepository.findOne({
        where: { name: updatePermissionDto.name },
      });

      if (existingPermission) {
        throw new ConflictException('Permission name already exists');
      }
    }

    // Update permission
    Object.assign(permission, { ...updatePermissionDto, updatedBy });
    const savedPermission = await this.permissionRepository.save(permission);

    // Log audit
    await this.auditService.logAction({
      module: 'users',
      action: 'update',
      recordId: id,
      recordType: 'permission',
      oldData,
      newData: savedPermission,
      userId: updatedBy,
    });

    return savedPermission;
  }

  async remove(id: string, deletedBy: string): Promise<void> {
    const permission = await this.findOne(id);

    // Check if permission is being used by roles
    if (permission.roles && permission.roles.length > 0) {
      throw new ConflictException(
        `Cannot delete permission "${permission.displayName}" because it is assigned to ${permission.roles.length} role(s)`,
      );
    }

    await this.permissionRepository.remove(permission);

    // Log audit
    await this.auditService.logAction({
      module: 'users',
      action: 'delete',
      recordId: id,
      recordType: 'permission',
      oldData: permission,
      userId: deletedBy,
    });
  }

  async seedDefaultPermissions(): Promise<void> {
    const defaultPermissions = [
      // Auth permissions
      { name: 'auth:login', displayName: 'Login', module: 'auth', action: 'login' },
      { name: 'auth:logout', displayName: 'Logout', module: 'auth', action: 'logout' },
      
      // User permissions
      { name: 'users:create', displayName: 'Create Users', module: 'users', action: 'create' },
      { name: 'users:read', displayName: 'Read Users', module: 'users', action: 'read' },
      { name: 'users:update', displayName: 'Update Users', module: 'users', action: 'update' },
      { name: 'users:delete', displayName: 'Delete Users', module: 'users', action: 'delete' },
      
      // Role permissions
      { name: 'roles:create', displayName: 'Create Roles', module: 'users', action: 'create', resource: 'roles' },
      { name: 'roles:read', displayName: 'Read Roles', module: 'users', action: 'read', resource: 'roles' },
      { name: 'roles:update', displayName: 'Update Roles', module: 'users', action: 'update', resource: 'roles' },
      { name: 'roles:delete', displayName: 'Delete Roles', module: 'users', action: 'delete', resource: 'roles' },
      
      // Planning permissions
      { name: 'planning:create', displayName: 'Create Plans', module: 'planning', action: 'create' },
      { name: 'planning:read', displayName: 'Read Plans', module: 'planning', action: 'read' },
      { name: 'planning:update', displayName: 'Update Plans', module: 'planning', action: 'update' },
      { name: 'planning:delete', displayName: 'Delete Plans', module: 'planning', action: 'delete' },
      { name: 'planning:approve', displayName: 'Approve Plans', module: 'planning', action: 'approve' },
      
      // Procurement permissions
      { name: 'procurement:create', displayName: 'Create Procurement', module: 'procurement', action: 'create' },
      { name: 'procurement:read', displayName: 'Read Procurement', module: 'procurement', action: 'read' },
      { name: 'procurement:update', displayName: 'Update Procurement', module: 'procurement', action: 'update' },
      { name: 'procurement:delete', displayName: 'Delete Procurement', module: 'procurement', action: 'delete' },
      { name: 'procurement:approve', displayName: 'Approve Procurement', module: 'procurement', action: 'approve' },
      
      // Inventory permissions
      { name: 'inventory:create', displayName: 'Create Inventory', module: 'inventory', action: 'create' },
      { name: 'inventory:read', displayName: 'Read Inventory', module: 'inventory', action: 'read' },
      { name: 'inventory:update', displayName: 'Update Inventory', module: 'inventory', action: 'update' },
      { name: 'inventory:delete', displayName: 'Delete Inventory', module: 'inventory', action: 'delete' },
      
      // Finance permissions
      { name: 'finance:create', displayName: 'Create Finance', module: 'finance', action: 'create' },
      { name: 'finance:read', displayName: 'Read Finance', module: 'finance', action: 'read' },
      { name: 'finance:update', displayName: 'Update Finance', module: 'finance', action: 'update' },
      { name: 'finance:delete', displayName: 'Delete Finance', module: 'finance', action: 'delete' },
      { name: 'finance:approve', displayName: 'Approve Finance', module: 'finance', action: 'approve' },
      
      // Reports permissions
      { name: 'reports:read', displayName: 'Read Reports', module: 'reports', action: 'read' },
      { name: 'reports:export', displayName: 'Export Reports', module: 'reports', action: 'export' },
    ];

    for (const permissionData of defaultPermissions) {
      const existingPermission = await this.permissionRepository.findOne({
        where: { name: permissionData.name },
      });

      if (!existingPermission) {
        const permission = this.permissionRepository.create({
          ...permissionData,
          description: `${permissionData.displayName} permission`,
          createdBy: 'system',
        });

        await this.permissionRepository.save(permission);
      }
    }
  }
}
