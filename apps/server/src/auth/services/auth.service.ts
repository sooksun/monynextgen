import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../../users/services/users.service';
import { LoginDto, LoginResponseDto } from '../dto/login.dto';
import { AuditService } from '../../common/services/audit.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private auditService: AuditService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    let user = await this.usersService.findByUsername(username);
    
    // If not found by username, try email
    if (!user) {
      user = await this.usersService.findByEmail(username);
    }

    if (user && await this.usersService.validatePassword(user, password)) {
      const { password: _, ...result } = user;
      return result;
    }

    return null;
  }

  async login(loginDto: LoginDto, ipAddress?: string, userAgent?: string): Promise<LoginResponseDto> {
    const user = await this.validateUser(loginDto.username, loginDto.password);
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User account is inactive');
    }

    // Extract permissions from roles
    const permissions = user.roles?.flatMap(role => 
      role.permissions?.map(permission => permission.name) || []
    ) || [];

    const payload = { 
      username: user.username, 
      sub: user.id 
    };

    const accessToken = this.jwtService.sign(payload);

    // Update last login
    await this.usersService.updateLastLogin(user.id);

    // Log audit
    await this.auditService.logAction({
      module: 'auth',
      action: 'login',
      recordId: user.id,
      recordType: 'user',
      description: 'User logged in',
      userId: user.id,
      ipAddress,
      userAgent,
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: 86400, // 24 hours
      user: {
        id: user.id,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        primaryRole: user.primaryRole,
        permissions: [...new Set(permissions)] as string[], // Remove duplicates
      },
    };
  }

  async logout(userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    // Log audit
    await this.auditService.logAction({
      module: 'auth',
      action: 'logout',
      recordId: userId,
      recordType: 'user',
      description: 'User logged out',
      userId,
      ipAddress,
      userAgent,
    });

    // Note: JWT tokens are stateless, so we can't revoke them on server side
    // In production, you might want to implement a token blacklist
  }

  async getProfile(userId: string) {
    const user = await this.usersService.findOne(userId);
    
    // Extract permissions from roles
    const permissions = user.roles?.flatMap(role => 
      role.permissions?.map(permission => permission.name) || []
    ) || [];

    return {
      id: user.id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      position: user.position,
      department: user.department,
      primaryRole: user.primaryRole,
      roles: user.roles?.map(role => ({
        id: role.id,
        name: role.name,
        displayName: role.displayName,
      })),
      permissions: [...new Set(permissions)],
      lastLoginAt: user.lastLoginAt,
    };
  }
}
