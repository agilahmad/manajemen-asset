import {
  JenisDokumenController,
  JenisMaintenanceController,
} from './../controllers/other.controller';
import {
  AssetTypeService,
  LocationService,
  AssetDocumentService,
  AssetLifecycleService,
  AssetMutationService,
  AssetMaintenanceService,
  UnitKerjaService,
  JenisDokumenService,
  JenisMaintenanceService,
} from './../services/other.service';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Asset } from '../entities/asset.entity';
import { AssetType } from '../entities/asset-type.entity';
import { Location } from '../entities/location.entity';
import { JenisDokumen } from '../entities/jenis-dokumen.entity';
import { AssetSpecification } from '../entities/asset-specification.entity';
import { AssetSpecDetail } from '../entities/asset-spec-detail.entity';
import { AssetResponsibility } from '../entities/asset-responsibility.entity';
import { AssetPlacement } from '../entities/asset-placement.entity';
import { AssetLifecycle } from '../entities/asset-lifecycle.entity';
import { AssetMaintenance } from '../entities/asset-maintenance.entity';
import { AssetMutation } from '../entities/asset-mutation.entity';
import { AssetDocument } from '../entities/asset-document.entity';
import { MulterModule } from '@nestjs/platform-express';
import { AssetService } from '../services/asset.service';
import { AssetController } from '../controllers/asset.controller';
import {
  AssetTypeController,
  LocationController,
  UnitKerjaController,
  AssetLifecycleController,
  AssetMaintenanceController,
  AssetMutationController,
  AssetDocumentController,
} from '../controllers/other.controller';
import { UnitKerja } from '../entities/unit-kerja.entity';
import { JenisMaintenance } from '../entities/jenis-maintenance.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Asset,
      AssetType,
      Location,
      AssetSpecification,
      AssetSpecDetail,
      UnitKerja,
      JenisDokumen,
      JenisMaintenance,
      AssetResponsibility,
      AssetPlacement,
      AssetLifecycle,
      AssetMaintenance,
      AssetMutation,
      AssetDocument,
    ]),
    MulterModule.register({
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    }),
  ],
  controllers: [
    AssetController,
    AssetTypeController,
    UnitKerjaController,
    JenisMaintenanceController,
    LocationController,
    AssetLifecycleController,
    AssetMaintenanceController,
    JenisDokumenController,
    AssetMutationController,
    AssetDocumentController,
  ],
  providers: [
    AssetService,
    AssetTypeService,
    LocationService,
    AssetDocumentService,
    AssetLifecycleService,
    AssetMutationService,
    AssetMaintenanceService,
    UnitKerjaService,
    JenisDokumenService,
    JenisMaintenanceService,
  ],
  exports: [AssetService],
})
export class AssetModule {}
