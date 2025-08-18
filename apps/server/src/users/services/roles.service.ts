import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { AuditService } from '@common/services/audit.service';

interface CreateRoleDto {
  name: string;
  displayName: string;
  description?: string;
  permissionIds?: string[];
}

interface UpdateRoleDto {
  name?: string;
  displayName?: string;
  description?: string;
  isActive?: boolean;
  permissionIds?: string[];
}

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    private auditService: AuditService,
  ) {}

  async create(createRoleDto: CreateRoleDto, createdBy: string): Promise<Role> {
    // Check if role name already exists
    const existingRole = await this.roleRepository.findOne({
      where: { name: createRoleDto.name },
    });

    if (existingRole) {
      throw new ConflictException('Role name already exists');
    }

    // Get permissions if provided
    let permissions: Permission[] = [];
    if (createRoleDto.permissionIds && createRoleDto.permissionIds.length > 0) {
      permissions = await this.permissionRepository.findByIds(createRoleDto.permissionIds);
    }

    // Create role
    const role = this.roleRepository.create({
      ...createRoleDto,
      permissions,
      createdBy,
    });

    const savedRole = await this.roleRepository.save(role);

    // Log audit
    await this.auditService.logAction({
      module: 'users',
      action: 'create',
      recordId: savedRole.id,
      recordType: 'role',
      newData: {
        name: savedRole.name,
        displayName: savedRole.displayName,
        permissionCount: permissions.length,
      },
      userId: createdBy,
    });

    return savedRole;
  }

  async findAll(): Promise<Role[]> {
    return this.roleRepository.find({
      relations: ['permissions'],
      order: { displayName: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['permissions', 'users'],
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  async findByName(name: string): Promise<Role | null> {
    return this.roleRepository.findOne({
      where: { name },
      relations: ['permissions'],
    });
  }

  async update(id: string, updateRoleDto: UpdateRoleDto, updatedBy: string): Promise<Role> {
    const role = await this.findOne(id);
    const oldData = { ...role };

    // Check for name conflict if updating name
    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const existingRole = await this.roleRepository.findOne({
        where: { name: updateRoleDto.name },
      });

      if (existingRole) {
        throw new ConflictException('Role name already exists');
      }
    }

    // Update permissions if provided
    if (updateRoleDto.permissionIds) {
      const permissions = await this.permissionRepository.findByIds(updateRoleDto.permissionIds);
      role.permissions = permissions;
    }

    // Update role
    Object.assign(role, { ...updateRoleDto, updatedBy });
    const savedRole = await this.roleRepository.save(role);

    // Log audit
    await this.auditService.logAction({
      module: 'users',
      action: 'update',
      recordId: id,
      recordType: 'role',
      oldData,
      newData: savedRole,
      userId: updatedBy,
    });

    return savedRole;
  }

  async remove(id: string, deletedBy: string): Promise<void> {
    const role = await this.findOne(id);

    // Check if role is being used by users
    if (role.users && role.users.length > 0) {
      throw new ConflictException(
        `Cannot delete role "${role.displayName}" because it is assigned to ${role.users.length} user(s)`,
      );
    }

    await this.roleRepository.remove(role);

    // Log audit
    await this.auditService.logAction({
      module: 'users',
      action: 'delete',
      recordId: id,
      recordType: 'role',
      oldData: role,
      userId: deletedBy,
    });
  }

  async assignPermissions(roleId: string, permissionIds: string[], updatedBy: string): Promise<Role> {
    const role = await this.findOne(roleId);
    const permissions = await this.permissionRepository.findByIds(permissionIds);
    
    const oldPermissions = role.permissions?.map(p => p.id) || [];
    role.permissions = permissions;
    
    const savedRole = await this.roleRepository.save(role);

    // Log audit
    await this.auditService.logAction({
      module: 'users',
      action: 'permissions_assigned',
      recordId: roleId,
      recordType: 'role',
      oldData: { permissionIds: oldPermissions },
      newData: { permissionIds },
      userId: updatedBy,
    });

    return savedRole;
  }
}
