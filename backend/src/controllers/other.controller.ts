import { RolePermissionService } from './../services/other.service';
import { ActivityLogService } from './../services/activity-log.service';
import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
  StreamableFile,
  BadRequestException,
} from '@nestjs/common';
import {
  AssetTypeService,
  LocationService,
  UnitKerjaService,
  JenisDokumenService,
  JenisMaintenanceService,
  AssetLifecycleService,
  AssetMaintenanceService,
  AssetMutationService,
  AssetDocumentService,
} from './../services/other.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { createReadStream, existsSync, mkdirSync } from 'fs';
import type { Response } from 'express';
import type { Multer } from 'multer';
import { join } from 'path';
import { writeFile } from 'fs/promises';
import { AssetDocument } from '../entities/asset-document.entity';

@UseGuards(JwtAuthGuard)
@Controller('asset-types')
export class AssetTypeController {
  constructor(private readonly service: AssetTypeService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}

@UseGuards(JwtAuthGuard)
@Controller('locations')
export class LocationController {
  constructor(private readonly service: LocationService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
@UseGuards(JwtAuthGuard)
@Controller('unit-kerja')
export class UnitKerjaController {
  constructor(private readonly service: UnitKerjaService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
@UseGuards(JwtAuthGuard)
@Controller('jenis-dokumen')
export class JenisDokumenController {
  constructor(private readonly service: JenisDokumenService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
@UseGuards(JwtAuthGuard)
@Controller('jenis-maintenance')
export class JenisMaintenanceController {
  constructor(private readonly service: JenisMaintenanceService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
@UseGuards(JwtAuthGuard)
@Controller('asset-lifecycle')
export class AssetLifecycleController {
  constructor(private readonly service: AssetLifecycleService) {}

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
@UseGuards(JwtAuthGuard)
@Controller('asset-maintenance')
export class AssetMaintenanceController {
  constructor(private readonly service: AssetMaintenanceService) {}

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
@UseGuards(JwtAuthGuard)
@Controller('asset-mutations')
export class AssetMutationController {
  constructor(private readonly service: AssetMutationService) {}

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
@UseGuards(JwtAuthGuard)
@Controller('asset-documents')
@Controller('asset-documents')
export class AssetDocumentController {
  constructor(private readonly service: AssetDocumentService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async create(
    @Body() body: Partial<AssetDocument>,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const fileName = `${Date.now()}-${file.originalname}`;
    const uploadDir = join(process.cwd(), 'uploads', 'asset-documents');

    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }

    const fullPath = join(uploadDir, fileName);
    await writeFile(fullPath, file.buffer);

    const payload: Partial<AssetDocument> = {
      ...body,
      filePath: `/uploads/asset-documents/${fileName}`,
    };

    return this.service.create(payload);
  }

  @Get()
  findAll(@Query('assetId') assetId?: string) {
    return this.service.findAll(assetId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Get(':id/download')
  async download(
    @Param('id') id: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { filePath, fileName, mimeType } =
      await this.service.downloadFile(id);

    res.set({
      'Content-Type': mimeType,
      'Content-Disposition': `inline; filename="${fileName}"`,
    });

    return new StreamableFile(createReadStream(filePath));
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('file'))
  async update(
    @Param('id') id: string,
    @Body() body: Partial<AssetDocument>,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const payload: Partial<AssetDocument> = { ...body };

    if (file) {
      const fileName = `${Date.now()}-${file.originalname}`;
      const uploadDir = join(process.cwd(), 'uploads', 'asset-documents');

      if (!existsSync(uploadDir)) {
        mkdirSync(uploadDir, { recursive: true });
      }

      const fullPath = join(uploadDir, fileName);
      await writeFile(fullPath, file.buffer);

      payload.filePath = `/uploads/asset-documents/${fileName}`;
    }

    return this.service.update(id, payload);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
@UseGuards(JwtAuthGuard)
@Controller('role-permissions')
export class RolePermissionController {
  constructor(private readonly service: RolePermissionService) {}

  @Get()
  getAll() {
    return this.service.getAllRolePermissions();
  }

  @Get('role/:roleId')
  getByRole(@Param('roleId') roleId: string) {
    return this.service.getPermissionsByRole(roleId);
  }

  @Post()
  create(@Body() body: any) {
    return this.service.assignPermissionToRole(body.roleId, body.permissionId);
  }

  @Post('seed')
  seed() {
    return this.service.seed();
  }

  @Get('roles')
  getRoles() {
    return this.service.getAllRoles();
  }

  @Get('roles/:id')
  getRoleById(@Param('id') id: string) {
    return this.service.getRoleById(id);
  }

  @Post('roles')
  createRole(@Body() body: any) {
    return this.service.createRole(body);
  }

  @Put('roles/:id')
  updateRole(@Param('id') id: string, @Body() body: any) {
    return this.service.updateRole(id, body);
  }

  @Delete('roles/:id')
  deleteRole(@Param('id') id: string) {
    return this.service.deleteRole(id);
  }

  @Get('permissions')
  getPermissions() {
    return this.service.getAllPermissions();
  }

  @Get('permissions/:id')
  getPermissionById(@Param('id') id: string) {
    return this.service.getPermissionById(id);
  }

  @Post('permissions')
  createPermission(@Body() body: any) {
    return this.service.createPermission(body);
  }

  @Put('permissions/:id')
  updatePermission(@Param('id') id: string, @Body() body: any) {
    return this.service.updatePermission(id, body);
  }

  @Delete('permissions/:id')
  deletePermission(@Param('id') id: string) {
    return this.service.deletePermission(id);
  }
  @Delete(':roleId/:permissionId')
  delete(
    @Param('roleId') roleId: string,
    @Param('permissionId') permissionId: string,
  ) {
    return this.service.removePermissionFromRole(roleId, permissionId);
  }
}
@UseGuards(JwtAuthGuard)
@Controller('activity-logs')
export class ActivityLogController {
  constructor(private readonly service: ActivityLogService) {}

  @Get()
  getAll() {
    return this.service.getAll();
  }
}
