import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset } from '../entities/asset.entity';
import { JenisMaintenance } from '../entities/jenis-maintenance.entity';
import { AssetDocument } from '../entities/asset-document.entity';
import { AssetLifecycle } from '../entities/asset-lifecycle.entity';
import { AssetMutation } from '../entities/asset-mutation.entity';
import { AssetMaintenance } from '../entities/asset-maintenance.entity';
import { AssetType } from '../entities/asset-type.entity';
import { Location } from '../entities/location.entity';
import { JenisDokumen } from '../entities/jenis-dokumen.entity';
import { Role } from '../entities/role.entity';
import { UnitKerja } from '../entities/unit-kerja.entity';
import { Permission } from '../entities/permission.entity';
import { RolePermission } from '../entities/role-permission.entity';
import { MaintenanceStatus } from '../enum/maintenance-status.enum';
import * as fs from 'fs';
import * as path from 'path';
import type { Multer } from 'multer';
import { promisify } from 'util';

const writeFile = promisify(fs.writeFile);
const unlink = promisify(fs.unlink);
const mkdir = promisify(fs.mkdir);

@Injectable()
export class AssetTypeService {
  constructor(
    @InjectRepository(AssetType)
    private repository: Repository<AssetType>,
  ) {}

  findAll() {
    return this.repository.find();
  }

  async findOne(id: string) {
    const item = await this.repository.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Asset Type not found');
    return item;
  }

  create(data: any) {
    const item = this.repository.create(data);
    return this.repository.save(item);
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    await this.repository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    await this.repository.remove(item);
    return { message: 'Asset Type deleted successfully' };
  }
}

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(Location)
    private repository: Repository<Location>,
  ) {}

  findAll() {
    return this.repository.find({ relations: ['parent', 'children'] });
  }

  async findOne(id: string) {
    const item = await this.repository.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });
    if (!item) throw new NotFoundException('Location not found');
    return item;
  }

  create(data: any) {
    const item = this.repository.create(data);
    return this.repository.save(item);
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    await this.repository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    await this.repository.remove(item);
    return { message: 'Location deleted successfully' };
  }
}

@Injectable()
export class UnitKerjaService {
  constructor(
    @InjectRepository(UnitKerja)
    private repository: Repository<UnitKerja>,
  ) {}

  findAll() {
    return this.repository.find({ relations: ['parent', 'children'] });
  }

  async findOne(id: string) {
    const item = await this.repository.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });
    if (!item) throw new NotFoundException('Unit Kerja not found');
    return item;
  }

  create(data: any) {
    const item = this.repository.create(data);
    return this.repository.save(item);
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    await this.repository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    await this.repository.remove(item);
    return { message: 'Unit Kerja deleted successfully' };
  }
}

@Injectable()
export class JenisDokumenService {
  constructor(
    @InjectRepository(JenisDokumen)
    private repository: Repository<JenisDokumen>,
  ) {}

  findAll() {
    return this.repository.find();
  }

  async findOne(id: string) {
    const item = await this.repository.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Jenis Dokumen not found');
    return item;
  }

  create(data: any) {
    const item = this.repository.create(data);
    return this.repository.save(item);
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    await this.repository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    await this.repository.remove(item);
    return { message: 'Jenis Dokumen deleted successfully' };
  }
}

@Injectable()
export class JenisMaintenanceService {
  constructor(
    @InjectRepository(JenisMaintenance)
    private repository: Repository<JenisMaintenance>,
  ) {}

  findAll() {
    return this.repository.find();
  }

  async findOne(id: string) {
    const item = await this.repository.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Jenis Maintenance not found');
    return item;
  }

  create(data: any) {
    const item = this.repository.create(data);
    return this.repository.save(item);
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    await this.repository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    await this.repository.remove(item);
    return { message: 'Jenis Maintenance deleted successfully' };
  }
}

@Injectable()
export class AssetLifecycleService {
  constructor(
    @InjectRepository(AssetLifecycle)
    private repository: Repository<AssetLifecycle>,
  ) {}

  create(data: any) {
    const item = this.repository.create(data);
    return this.repository.save(item);
  }

  async update(id: string, data: any) {
    await this.repository.update(id, data);
    return this.repository.findOne({ where: { id } });
  }

  async remove(id: string) {
    const item = await this.repository.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Lifecycle asset not found');
    await this.repository.remove(item);
    return { message: 'Lifecycle asset deleted successfully' };
  }
}

@Injectable()
export class AssetMaintenanceService {
  constructor(
    @InjectRepository(AssetMaintenance)
    private repository: Repository<AssetMaintenance>,
  ) {}

  create(data: any) {
    const entity = this.repository.create(data);
    return this.repository.save(entity);
  }

  async update(id: string, data: any) {
    const entity = await this.repository.findOne({ where: { id } });

    if (!entity) return null;

    Object.assign(entity, data);

    return this.repository.save(entity);
  }

  async remove(id: string) {
    const item = await this.repository.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Maintenance not found');
    await this.repository.remove(item);
    return { message: 'Maintenance deleted successfully' };
  }

  async autoUpdateStatus() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.repository
      .createQueryBuilder()
      .update()
      .set({
        status: MaintenanceStatus.in_progress as any,
      })
      .where('status = :status', {
        status: MaintenanceStatus.scheduled,
      })
      .andWhere('DATE(tanggalDijadwalkan) = DATE(:today)', { today })
      .execute();

    const inProgress = await this.repository.find({
      where: {
        status: MaintenanceStatus.in_progress as any,
      },
      select: ['assetId'],
    });

    const assetIds = inProgress.map((m) => m.assetId);

    if (assetIds.length > 0) {
      await this.repository.manager
        .createQueryBuilder()
        .update('assets')
        .set({ status: 'maintenance' })
        .where('id IN (:...ids)', { ids: assetIds })
        .execute();
    }
  }
}

@Injectable()
export class AssetMutationService {
  constructor(
    @InjectRepository(AssetMutation)
    private repository: Repository<AssetMutation>,
  ) {}

  create(data: any) {
    const item = this.repository.create(data);
    return this.repository.save(item);
  }
  async update(id: string, data: any) {
    await this.repository.update(id, data);
    return this.repository.findOne({ where: { id } });
  }

  async remove(id: string) {
    const item = await this.repository.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Lifecycle asset not found');
    await this.repository.remove(item);
    return { message: 'Lifecycle asset deleted successfully' };
  }
}

@Injectable()
export class AssetDocumentService {
  constructor(
    @InjectRepository(AssetDocument)
    private readonly repository: Repository<AssetDocument>,
  ) {}

  async create(data: Partial<AssetDocument>) {
    const item = this.repository.create({
      assetId: data.assetId,
      jenisDokumenId: data.jenisDokumenId,
      nomorDokumen: data.nomorDokumen,
      tanggal: data.tanggal,
      filePath: data.filePath,
    });

    return this.repository.save(item);
  }

  async findAll(assetId?: string) {
    const where = assetId ? { assetId } : {};
    return this.repository.find({
      where,
      relations: ['asset', 'jenisDokumen'],
      order: { tanggal: 'DESC' },
    });
  }

  async findOne(id: string) {
    const item = await this.repository.findOne({
      where: { id },
      relations: ['asset', 'jenisDokumen'],
    });
    if (!item) throw new NotFoundException('Document not found');
    return item;
  }

  async update(id: string, data: Partial<AssetDocument>) {
    const existing = await this.repository.findOne({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Asset document not found');
    }

    const updated = this.repository.merge(existing, data);
    return this.repository.save(updated);
  }

  async remove(id: string) {
    const item = await this.findOne(id);

    if (item.filePath) {
      const filePath = path.join(process.cwd(), item.filePath);
      try {
        await unlink(filePath);
      } catch (error) {
        console.error('Error deleting file:', error);
      }
    }

    await this.repository.remove(item);
    return { message: 'Document deleted successfully' };
  }

  async downloadFile(id: string) {
    const item = await this.findOne(id);
    if (!item || !item.filePath) {
      throw new NotFoundException('File not found');
    }

    const relativePath = item.filePath.replace(/^\/+/, '');

    const filePath = path.join(process.cwd(), relativePath);

    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('File not found on server');
    }

    const fileName = path.basename(filePath);

    return {
      filePath,
      fileName,
      mimeType: this.getMimeType(fileName),
    };
  }

  private getMimeType(fileName: string): string {
    const ext = path.extname(fileName).toLowerCase();
    const mimeTypes: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx':
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
    };
    return mimeTypes[ext] || 'application/octet-stream';
  }
}

@Injectable()
export class RolePermissionService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    @InjectRepository(RolePermission)
    private rolePermissionRepository: Repository<RolePermission>,
  ) {}

  async createRole(data: Partial<Role>) {
    const role = this.roleRepository.create(data);
    return this.roleRepository.save(role);
  }

  async updateRole(id: string, data: Partial<Role>) {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) throw new NotFoundException('Role not found');
    Object.assign(role, data);
    return this.roleRepository.save(role);
  }

  async deleteRole(id: string) {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) throw new NotFoundException('Role not found');
    await this.roleRepository.remove(role);
    return { message: 'Role deleted successfully' };
  }

  async getAllRoles() {
    return this.roleRepository.find();
  }

  async getRoleById(id: string) {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async createPermission(data: Partial<Permission>) {
    const permission = this.permissionRepository.create(data);
    return this.permissionRepository.save(permission);
  }

  async updatePermission(id: string, data: Partial<Permission>) {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });
    if (!permission) throw new NotFoundException('Permission not found');
    Object.assign(permission, data);
    return this.permissionRepository.save(permission);
  }

  async deletePermission(id: string) {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });
    if (!permission) throw new NotFoundException('Permission not found');
    await this.permissionRepository.remove(permission);
    return { message: 'Permission deleted successfully' };
  }

  async getAllPermissions() {
    return this.permissionRepository.find();
  }

  async getPermissionById(id: string) {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });
    if (!permission) throw new NotFoundException('Permission not found');
    return permission;
  }

  async assignPermissionToRole(roleId: string, permissionId: string) {
    const role = await this.roleRepository.findOne({ where: { id: roleId } });
    if (!role) throw new NotFoundException('Role not found');

    const permission = await this.permissionRepository.findOne({
      where: { id: permissionId },
    });
    if (!permission) throw new NotFoundException('Permission not found');

    const existing = await this.rolePermissionRepository.findOne({
      where: { roleId, permissionId },
    });
    if (existing) throw new Error('Permission already assigned to role');

    const rolePermission = this.rolePermissionRepository.create({
      roleId,
      permissionId,
    });
    return this.rolePermissionRepository.save(rolePermission);
  }

  async removePermissionFromRole(roleId: string, permissionId: string) {
    const rolePermission = await this.rolePermissionRepository.findOne({
      where: { roleId, permissionId },
    });
    if (!rolePermission)
      throw new NotFoundException('Role Permission not found');
    await this.rolePermissionRepository.remove(rolePermission);
    return { message: 'Permission removed from role successfully' };
  }

  async getPermissionsByRole(roleId: string) {
    return this.rolePermissionRepository.find({
      where: { roleId },
      relations: { permission: true, role: true },
    });
  }

  async getAllRolePermissions() {
    return this.rolePermissionRepository.find({
      relations: ['role', 'permission'],
    });
  }

  async seed() {
    const adminRole = await this.roleRepository.findOne({
      where: { name: 'admin' },
    });
    const userRole = await this.roleRepository.findOne({
      where: { name: 'user' },
    });

    if (!adminRole || !userRole) {
      throw new NotFoundException('Roles not found');
    }

    const permissions = await this.permissionRepository.find();

    for (const permission of permissions) {
      await this.rolePermissionRepository.save({
        roleId: adminRole.id,
        permissionId: permission.id,
      });
    }

    return { message: 'Seed completed successfully' };
  }
}
