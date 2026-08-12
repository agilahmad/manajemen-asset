import { JwtModule } from '@nestjs/jwt';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserController } from '../controllers/user.controller';
import { UserService } from '../services/user.service';
import { User } from '../entities/user.entity';
import { UserRole } from '../entities/user-role.entity';
import { ActivityLogService } from '../services/activity-log.service';
import { ActivityLog } from '../entities/user-activity-log.entity';
import { Role } from '../entities/role.entity';
import { RolePermissionController } from '../controllers/other.controller';
import { ActivityLogController } from '../controllers/other.controller';
import { RolePermissionService } from '../services/other.service';
import { RolePermission } from '../entities/role-permission.entity';
import { Permission } from '../entities/permission.entity';
import { ActivityLogInterceptor } from '../interceptors/activity-log.interceptor';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';


@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      UserRole,
      ActivityLog,
      Role,
      RolePermission,
      Permission,
    ]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || '25ba129c253b1acea920fec715183fbb944c98b9d191e3374adb6580b9f04c79',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [UserController, RolePermissionController, ActivityLogController],
  providers: [
    UserService,
    RolePermissionService,
    ActivityLogService,
    ActivityLogInterceptor,
    JwtAuthGuard,
    // {
    //   provide: APP_INTERCEPTOR,
    //   useClass: ActivityLogInterceptor,
    // },
  ],
  exports: [UserService],
})
export class UserModule {}
