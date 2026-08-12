import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { User } from './entities/user.entity';
import { Role } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { UserRole } from './entities/user-role.entity';
import { RolePermission } from './entities/role-permission.entity';
import { ActivityLog } from './entities/user-activity-log.entity';
import { UnitKerja } from './entities/unit-kerja.entity';
import { AssetType } from './entities/asset-type.entity';
import { Location } from './entities/location.entity';
import { JenisDokumen } from './entities/jenis-dokumen.entity';
import { JenisMaintenance } from './entities/jenis-maintenance.entity';
import { Asset } from './entities/asset.entity';
import { AssetSpecification } from './entities/asset-specification.entity';
import { AssetSpecDetail } from './entities/asset-spec-detail.entity';
import { AssetResponsibility } from './entities/asset-responsibility.entity';
import { AssetPlacement } from './entities/asset-placement.entity';
import { AssetLifecycle } from './entities/asset-lifecycle.entity';
import { AssetMaintenance } from './entities/asset-maintenance.entity';
import { AssetMutation } from './entities/asset-mutation.entity';
import { AssetDocument } from './entities/asset-document.entity';
import { JwtStrategy } from './auth/jwt.strategy';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { UserModule } from './modules/user.module';
import { AssetModule } from './modules/asset.module';
import { ActivityLogService } from './services/activity-log.service';
import { ActivityLogInterceptor } from './interceptors/activity-log.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        return {
          secret: process.env.JWT_SECRET || '25ba129c253b1acea920fec715183fbb944c98b9d191e3374adb6580b9f04c79',
          signOptions: { expiresIn: '1d' },
        };
      },
      inject: [ConfigService],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE'),
        entities: [
          User,
          Role,
          Permission,
          UserRole,
          RolePermission,
          ActivityLog,
          UnitKerja,
          AssetType,
          Location,
          JenisDokumen,
          JenisMaintenance,
          Asset,
          AssetSpecification,
          AssetSpecDetail,
          AssetResponsibility,
          AssetPlacement,
          AssetLifecycle,
          AssetMaintenance,
          AssetMutation,
          AssetDocument,
        ],
        synchronize: true,
        logging: true,
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([ActivityLog]),
    UserModule,
    AssetModule,
  ],
  providers: [
    JwtStrategy,
    ActivityLogService,
    ActivityLogInterceptor,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
  exports: [ActivityLogService],
})
export class AppModule {
  constructor() {
  }
}