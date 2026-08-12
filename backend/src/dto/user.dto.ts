import { IsString, IsEmail, IsOptional, IsEnum, IsUUID, MinLength } from 'class-validator';
import { UserStatus } from '../entities/user.entity';

export class CreateUserDto {
  @IsString()
  username: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsEnum(UserStatus)
  @IsOptional()
  status?: UserStatus;

  @IsString()
  nip: string;

  @IsString()
  namaLengkap: string;

  @IsString()
  @IsOptional()
  jabatan?: string;

  @IsUUID()
  @IsOptional()
  unitKerjaId?: string;
}

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  username?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @MinLength(6)
  @IsOptional()
  password?: string;

  @IsEnum(UserStatus)
  @IsOptional()
  status?: UserStatus;

  @IsString()
  @IsOptional()
  nip?: string;

  @IsString()
  @IsOptional()
  namaLengkap?: string;

  @IsString()
  @IsOptional()
  jabatan?: string;

  @IsUUID()
  @IsOptional()
  unitKerjaId?: string;

  @IsUUID()
  @IsOptional()
  roleId?: string;
}

export class LoginDto {
  @IsString()
  username: string;

  @IsString()
  password: string;
}

export class ChangePasswordDto {
  @IsString()
  oldPassword: string;

  @IsString()
  @MinLength(6)
  newPassword: string;
}

export class CreateUserRoleDto {
  @IsUUID()
  roleId: string;
}

export class CreateActivityLogDto {
  @IsString()
  action: string;

  @IsString()
  resource: string;

  @IsUUID()
  @IsOptional()
  resourceId?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  ipAddress?: string;

  @IsString()
  @IsOptional()
  userAgent?: string;
}

export class CreateRoleDto {
  @IsString()
  name: string;
}

export class CreatePermissionDto {
  @IsString()
  code: string;

  @IsString()
  resource: string;

  @IsString()
  action: string;
}

export class CreateRolePermissionDto {
  @IsUUID()
  roleId: string;

  @IsUUID()
  permissionId: string;
}

export class CreateUnitKerjaDto {
  @IsString()
  kode: string;

  @IsString()
  nama: string;

  @IsUUID()
  @IsOptional()
  parentId?: string;
}

export class UpdateUnitKerjaDto {
  @IsString()
  @IsOptional()
  kode?: string;

  @IsString()
  @IsOptional()
  nama?: string;

  @IsUUID()
  @IsOptional()
  parentId?: string;
}