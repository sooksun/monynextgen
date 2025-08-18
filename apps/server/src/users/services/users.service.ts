import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { PaginationDto, createPaginatedResult } from '@common/dto/pagination.dto';
import { AuditService } from '@common/services/audit.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    private auditService: AuditService,
  ) {}

  async create(createUserDto: CreateUserDto, createdBy: string): Promise<User> {
    // Check if username or email already exists
    const existingUser = await this.userRepository.findOne({
      where: [
        { username: createUserDto.username },
        { email: createUserDto.email },
      ],
    });

    if (existingUser) {
      throw new ConflictException(
        existingUser.username === createUserDto.username
          ? 'Username already exists'
          : 'Email already exists',
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);

    // Get roles if provided
    let roles: Role[] = [];
    if (createUserDto.roleIds && createUserDto.roleIds.length > 0) {
      roles = await this.roleRepository.findByIds(createUserDto.roleIds);
    }

    // Create user
    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
      roles,
      createdBy,
    });

    const savedUser = await this.userRepository.save(user);

    // Log audit
    await this.auditService.logAction({
      module: 'users',
      action: 'create',
      recordId: savedUser.id,
      recordType: 'user',
      newData: {
        username: savedUser.username,
        email: savedUser.email,
        primaryRole: savedUser.primaryRole,
      },
      userId: createdBy,
    });

    // Return user without password
    delete savedUser.password;
    return savedUser;
  }

  async findAll(paginationDto: PaginationDto) {
    const { page, limit, search, sortBy, sortOrder } = paginationDto;
    
    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'roles')
      .select([
        'user.id',
        'user.username',
        'user.firstName',
        'user.lastName',
        'user.email',
        'user.phone',
        'user.position',
        'user.department',
        'user.primaryRole',
        'user.isActive',
        'user.lastLoginAt',
        'user.createdAt',
        'user.updatedAt',
        'roles.id',
        'roles.name',
        'roles.displayName',
      ]);

    if (search) {
      queryBuilder.where(
        '(user.username LIKE :search OR user.firstName LIKE :search OR user.lastName LIKE :search OR user.email LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Sorting
    const validSortFields = ['username', 'firstName', 'lastName', 'email', 'createdAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`user.${sortField}`, sortOrder);

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return createPaginatedResult(data, total, page, limit);
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles', 'roles.permissions'],
      select: [
        'id',
        'username',
        'firstName',
        'lastName',
        'email',
        'phone',
        'position',
        'department',
        'primaryRole',
        'isActive',
        'lastLoginAt',
        'createdAt',
        'updatedAt',
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { username },
      relations: ['roles', 'roles.permissions'],
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      relations: ['roles', 'roles.permissions'],
    });
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    updatedBy: string,
  ): Promise<User> {
    const user = await this.findOne(id);
    const oldData = { ...user };

    // Check for conflicts if updating username or email
    if (updateUserDto.username || updateUserDto.email) {
      const existingUser = await this.userRepository.findOne({
        where: [
          { username: updateUserDto.username },
          { email: updateUserDto.email },
        ],
      });

      if (existingUser && existingUser.id !== id) {
        throw new ConflictException('Username or email already exists');
      }
    }

    // Hash password if provided
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 12);
    }

    // Update roles if provided
    if (updateUserDto.roleIds) {
      const roles = await this.roleRepository.findByIds(updateUserDto.roleIds);
      user.roles = roles;
    }

    // Update user
    Object.assign(user, { ...updateUserDto, updatedBy });
    const savedUser = await this.userRepository.save(user);

    // Log audit
    await this.auditService.logAction({
      module: 'users',
      action: 'update',
      recordId: id,
      recordType: 'user',
      oldData,
      newData: savedUser,
      userId: updatedBy,
    });

    // Return user without password
    delete savedUser.password;
    return savedUser;
  }

  async remove(id: string, deletedBy: string): Promise<void> {
    const user = await this.findOne(id);

    await this.userRepository.remove(user);

    // Log audit
    await this.auditService.logAction({
      module: 'users',
      action: 'delete',
      recordId: id,
      recordType: 'user',
      oldData: user,
      userId: deletedBy,
    });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.userRepository.update(id, {
      lastLoginAt: new Date(),
    });
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }
}