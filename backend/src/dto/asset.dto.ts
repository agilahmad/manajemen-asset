import { IsString, IsOptional, IsEnum, IsUUID, IsNumber, IsDateString, IsArray, ValidateNested, IsDecimal } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { AssetStatus } from '../entities/asset.entity';
import { MaintenanceStatus } from '../entities/asset-maintenance.entity';

export class CreateAssetTypeDto {
  @IsString()
  kode: string;

  @IsString()
  nama: string;

  @IsString()
  kategori: string;
}

export class UpdateAssetTypeDto {
  @IsString()
  @IsOptional()
  kode?: string;

  @IsString()
  @IsOptional()
  nama?: string;

  @IsString()
  @IsOptional()
  kategori?: string;
}

export class CreateLocationDto {
  @IsString()
  kode: string;

  @IsString()
  nama: string;

  @IsUUID()
  @IsOptional()
  parentId?: string;
}

export class UpdateLocationDto {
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

export class CreateJenisDokumenDto {
  @IsString()
  kode: string;

  @IsString()
  nama: string;
}

export class UpdateJenisDokumenDto {
  @IsString()
  @IsOptional()
  kode?: string;

  @IsString()
  @IsOptional()
  nama?: string;
}

export class CreateJenisMaintenanceDto {
  @IsString()
  kode: string;

  @IsString()
  nama: string;

  @IsString()
  @IsOptional()
  deskripsi?: string;
}

export class UpdateJenisMaintenanceDto {
  @IsString()
  @IsOptional()
  kode?: string;

  @IsString()
  @IsOptional()
  nama?: string;

  @IsString()
  @IsOptional()
  deskripsi?: string;
}

export class CreateAssetSpecDetailDto {
  @IsString()
  atribut: string;

  @IsString()
  nilai: string;
}

export class CreateAssetSpecificationDto {
  @IsString()
  brand: string;

  @IsString()
  model: string;

  @IsString()
  @IsOptional()
  catatan?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAssetSpecDetailDto)
  @IsOptional()
  details?: CreateAssetSpecDetailDto[];
}

export class UpdateAssetSpecificationDto {
  @IsString()
  @IsOptional()
  brand?: string;

  @IsString()
  @IsOptional()
  model?: string;

  @IsString()
  @IsOptional()
  catatan?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAssetSpecDetailDto)
  @IsOptional()
  details?: CreateAssetSpecDetailDto[];
}

export class CreateAssetResponsibilityDto {
  @IsString()
  nip: string;

  @IsString()
  nama: string;

  @IsString()
  jabatan: string;

  @IsUUID()
  unitKerjaId: string;

  @IsDateString()
  tanggalMulai: string;

  @IsDateString()
  @IsOptional()
  tanggalAkhir?: string;
}

export class UpdateAssetResponsibilityDto extends PartialType(
  CreateAssetResponsibilityDto,
) {}

export class CreateAssetPlacementDto {
  @IsUUID()
  locationId: string;

  @IsDateString()
  sejak: string;

  @IsDateString()
  @IsOptional()
  sampai?: string;
}

export class UpdateAssetPlacementDto {
  @IsUUID()
  @IsOptional()
  locationId?: string;

  @IsDateString()
  @IsOptional()
  sejak?: string;

  @IsDateString()
  @IsOptional()
  sampai?: string;
}

export class MoveAssetDto {
  @IsUUID()
  fromLocationId: string;

  @IsUUID()
  toLocationId: string;

  @IsDateString()
  tanggalPindah: string;

  @IsString()
  @IsOptional()
  catatan?: string;
}

export class CreateAssetLifecycleDto {
  @IsUUID()
  assetId: string;

  @IsString()
  tahap: string;

  @IsDateString()
  tanggal: string;

  @IsString()
  @IsOptional()
  catatan?: string;
}

export class CreateAssetMaintenanceDto {
  @IsUUID()
  assetId: string;

  @IsUUID()
  jenisMaintenanceId: string;

  @IsEnum(MaintenanceStatus)
  @IsOptional()
  status?: MaintenanceStatus;

  @IsDateString()
  tanggalDijadwalkan: string;

  @IsDateString()
  @IsOptional()
  tanggalPelaksanaan?: string;

  @IsDateString()
  @IsOptional()
  tanggalSelesai?: string;

  @IsNumber()
  @IsOptional()
  biaya?: number;

  @IsString()
  @IsOptional()
  penyedia?: string;

  @IsString()
  @IsOptional()
  catatan?: string;
}

export class UpdateAssetMaintenanceDto {
  @IsUUID()
  @IsOptional()
  assetId?: string;

  @IsUUID()
  @IsOptional()
  jenisMaintenanceId?: string;

  @IsEnum(MaintenanceStatus)
  @IsOptional()
  status?: MaintenanceStatus;

  @IsDateString()
  @IsOptional()
  tanggalDijadwalkan?: string;

  @IsDateString()
  @IsOptional()
  tanggalPelaksanaan?: string;

  @IsDateString()
  @IsOptional()
  tanggalSelesai?: string;

  @IsNumber()
  @IsOptional()
  biaya?: number;

  @IsString()
  @IsOptional()
  penyedia?: string;

  @IsString()
  @IsOptional()
  catatan?: string;
}

export class CreateAssetMutationDto {
  @IsUUID()
  assetId: string;

  @IsUUID()
  dariUnitId: string;

  @IsUUID()
  keUnitId: string;

  @IsDateString()
  tanggal: string;

  @IsString()
  @IsOptional()
  nomorDokumen?: string;

  @IsString()
  @IsOptional()
  catatan?: string;
}

export class CreateAssetDocumentDto {
  @IsUUID()
  assetId: string;

  @IsUUID()
  jenisDokumenId: string;

  @IsString()
  nomorDokumen: string;

  @IsDateString()
  tanggal: string;

  @IsString()
  filePath: string;
}

export class CreateAssetDto {
  @IsString()
  kodeAset: string;

  @IsString()
  namaAset: string;

  @IsString()
  @IsOptional()
  nomorSeri?: string;

  @IsUUID()
  assetTypeId: string;

  @IsEnum(AssetStatus)
  status: AssetStatus;

  @IsString()
  kondisi: string;

  @IsNumber()
  tahunPerolehan: number;

  @IsNumber()
  nilaiPerolehan: number;

  @IsString()
  sumberAnggaran: string;

  @ValidateNested()
  @Type(() => CreateAssetSpecificationDto)
  @IsOptional()
  spesifikasi?: CreateAssetSpecificationDto;

  @ValidateNested()
  @Type(() => CreateAssetResponsibilityDto)
  @IsOptional()
  penanggungJawab?: CreateAssetResponsibilityDto;

  @ValidateNested()
  @Type(() => CreateAssetPlacementDto)
  @IsOptional()
  penempatan?: CreateAssetPlacementDto;
}

export class UpdateAssetDto {
  @IsString()
  @IsOptional()
  kodeAset?: string;

  @IsString()
  @IsOptional()
  namaAset?: string;

  @IsString()
  @IsOptional()
  nomorSeri?: string;

  @IsUUID()
  @IsOptional()
  assetTypeId?: string;

  @IsEnum(AssetStatus)
  @IsOptional()
  status?: AssetStatus;

  @IsString()
  @IsOptional()
  kondisi?: string;

  @IsNumber()
  @IsOptional()
  tahunPerolehan?: number;

  @IsNumber()
  @IsOptional()
  nilaiPerolehan?: number;

  @IsString()
  @IsOptional()
  sumberAnggaran?: string;

  @ValidateNested()
  @Type(() => UpdateAssetSpecificationDto)
  @IsOptional()
  spesifikasi?: UpdateAssetSpecificationDto;
}