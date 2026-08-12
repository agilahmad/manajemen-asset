import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserRole } from '../entities/user-role.entity';
import { ActivityLog } from '../entities/user-activity-log.entity';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserRole)
    private userRoleRepository: Repository<UserRole>,
    @InjectRepository(ActivityLog)
    private activityLogRepository: Repository<ActivityLog>,
    private readonly jwtService: JwtService,
  ) {}

  async findAll() {
    return this.userRepository.find({
      relations: ['unitKerja', 'roles', 'roles.role'],
    });
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['unitKerja', 'roles', 'roles.role'],
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async getCurrentUser(userId: string) {
    return this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles', 'roles.role', 'unitKerja'],
    });
  }

  async create(data: any) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = this.userRepository.create({
      ...data,
      password: hashedPassword,
    });
    return this.userRepository.save(user);
  }

  async update(id: string, data: Partial<User> & { roleId?: string }) {
    await this.findOne(id);

    const { roleId, ...userData } = data;

    if (userData.password) {
      userData.password = await bcrypt.hash(userData.password, 10);
    }

    await this.userRepository.update(id, userData);

    if (roleId) {
      await this.userRoleRepository.delete({ userId: id });

      await this.userRoleRepository.save({
        userId: id,
        roleId: roleId,
      });
    }

    return this.findOne(id);
  }

  async remove(id: string) {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
    return { message: 'User deleted successfully' };
  }

  async login(username: string, password: string) {
    const user = await this.userRepository.findOne({
      where: [{ username }, { email: username }],
      relations: ['roles', 'roles.role'],
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new BadRequestException('Invalid credentials');
    }

    await this.userRepository.update(user.id, { lastLogin: new Date() });

    const payload = {
      sub: user.id,
      username: user.username,
      roles: user.roles?.map((r) => r.role?.name),
    };

    const access_token = this.jwtService.sign(payload);

    const { password: _, ...safeUser } = user;

    return {
      token: access_token,
      user: safeUser,
    };
  }

  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
  ) {
    const user = await this.findOne(userId);

    if (!(await bcrypt.compare(oldPassword, user.password))) {
      throw new BadRequestException('Old password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userRepository.update(userId, { password: hashedPassword });
    return { message: 'Password changed successfully' };
  }

  async getPermissions(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: [
        'roles',
        'roles.role',
        'roles.role.permissions',
        'roles.role.permissions.permission',
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const rolePermissions = user.roles.flatMap((userRole) =>
      userRole.role.permissions.map((rp) => ({
        roleId: rp.roleId,
        permissionId: rp.permissionId,
        role: {
          id: userRole.role.id,
          name: userRole.role.name,
        },
        permission: {
          id: rp.permission.id,
          code: rp.permission.code,
          resource: rp.permission.resource,
          action: rp.permission.action,
        },
      })),
    );

    return rolePermissions;
  }

  async addRole(userId: string, roleId: string) {
    const userRole = this.userRoleRepository.create({ userId, roleId });
    return this.userRoleRepository.save(userRole);
  }

  async getActivityLogs(userId: string) {
    return this.activityLogRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async createActivityLog(userId: string, data: any) {
    const log = this.activityLogRepository.create({
      userId,
      ...data,
    });
    return this.activityLogRepository.save(log);
  }
}
