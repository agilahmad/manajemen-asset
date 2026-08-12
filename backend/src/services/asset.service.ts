import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Asset } from '../entities/asset.entity';
import { AssetPlacement } from '../entities/asset-placement.entity';
import { AssetLifecycle } from '../entities/asset-lifecycle.entity';
import { AssetMaintenance } from '../entities/asset-maintenance.entity';
import { AssetMutation } from '../entities/asset-mutation.entity';
import { AssetDocument } from '../entities/asset-document.entity';
import { AssetSpecification } from '../entities/asset-specification.entity';
import { AssetSpecDetail } from '../entities/asset-spec-detail.entity';
import { AssetResponsibility } from '../entities/asset-responsibility.entity';
import { AssetMaintenanceService } from './other.service';

@Injectable()
export class AssetService {
  constructor(
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
    @InjectRepository(AssetPlacement)
    private placementRepository: Repository<AssetPlacement>,
    @InjectRepository(AssetLifecycle)
    private lifecycleRepository: Repository<AssetLifecycle>,
    @InjectRepository(AssetMaintenance)
    private maintenanceRepository: Repository<AssetMaintenance>,
    @InjectRepository(AssetMutation)
    private mutationRepository: Repository<AssetMutation>,
    @InjectRepository(AssetDocument)
    private documentRepository: Repository<AssetDocument>,
    @InjectRepository(AssetSpecification)
    private specificationRepository: Repository<AssetSpecification>,
    @InjectRepository(AssetSpecDetail)
    private specDetailRepository: Repository<AssetSpecDetail>,
    @InjectRepository(AssetResponsibility)
    private responsibilityRepository: Repository<AssetResponsibility>,
    private readonly assetMaintenanceService: AssetMaintenanceService,
  ) {}

  async findAll(filters?: any) {
    await this.assetMaintenanceService.autoUpdateStatus();
    const query = this.assetRepository
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.assetType', 'assetType')
      .leftJoinAndSelect('asset.spesifikasi', 'spesifikasi')
      .leftJoinAndSelect('spesifikasi.details', 'details')
      .leftJoinAndSelect('asset.penanggungJawab', 'penanggungJawab')
      .leftJoinAndSelect('penanggungJawab.unitKerja', 'unitKerja');

    if (filters?.status) {
      query.andWhere('asset.status = :status', { status: filters.status });
    }
    if (filters?.assetTypeId) {
      query.andWhere('asset.assetTypeId = :assetTypeId', {
        assetTypeId: filters.assetTypeId,
      });
    }
    if (filters?.kondisi) {
      query.andWhere('asset.kondisi = :kondisi', { kondisi: filters.kondisi });
    }
    if (filters?.tahunPerolehan) {
      query.andWhere('asset.tahunPerolehan = :tahun', {
        tahun: filters.tahunPerolehan,
      });
    }
    if (filters?.search) {
      query.andWhere(
        '(asset.kodeAset LIKE :search OR asset.namaAset LIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    return query.getMany();
  }

  async findOne(id: string) {
    const asset = await this.assetRepository.findOne({
      where: { id },
      relations: [
        'assetType',
        'spesifikasi',
        'spesifikasi.details',
        'penanggungJawab',
        'penanggungJawab.unitKerja',
      ],
    });
    if (!asset) {
      throw new NotFoundException('Asset not found');
    }
    return asset;
  }

  async create(data: any): Promise<Asset> {
    const asset = this.assetRepository.create(data);
    const savedAssetResult = await this.assetRepository.save(asset);
    const savedAsset = Array.isArray(savedAssetResult)
      ? savedAssetResult[0]
      : savedAssetResult;
    const assetId = savedAsset.id;

    if (data.spesifikasi) {
      const spec = this.specificationRepository.create({
        assetId: assetId,
        brand: data.spesifikasi.brand,
        model: data.spesifikasi.model,
        catatan: data.spesifikasi.catatan,
      });
      const savedSpecResult = await this.specificationRepository.save(spec);
      const savedSpec = Array.isArray(savedSpecResult)
        ? savedSpecResult[0]
        : savedSpecResult;
      const specId = savedSpec.id;

      if (data.spesifikasi.details && data.spesifikasi.details.length > 0) {
        const details = data.spesifikasi.details.map((detail: any) =>
          this.specDetailRepository.create({
            specId: specId,
            atribut: detail.atribut,
            nilai: detail.nilai,
          }),
        );
        await this.specDetailRepository.save(details);
      }
    }

    if (data.penanggungJawab) {
      const pjArray = Array.isArray(data.penanggungJawab)
        ? data.penanggungJawab
        : [data.penanggungJawab];

      for (const pj of pjArray) {
        const responsibilityData: any = {
          assetId: assetId,
          nip: pj.nip,
          nama: pj.nama,
          jabatan: pj.jabatan,
          unitKerjaId: pj.unitKerjaId,
          tanggalMulai: pj.tanggalMulai
            ? new Date(pj.tanggalMulai)
            : new Date(),
        };

        if (pj.tanggalAkhir) {
          responsibilityData.tanggalAkhir = new Date(pj.tanggalAkhir);
        }

        const responsibility =
          this.responsibilityRepository.create(responsibilityData);
        await this.responsibilityRepository.save(responsibility);
      }
    }

    if (data.penempatan) {
      const placement = this.placementRepository.create({
        assetId: assetId,
        locationId: data.penempatan.locationId,
        sejak: data.penempatan.sejak
          ? new Date(data.penempatan.sejak)
          : new Date(),
      });
      if (data.penempatan.sampai) {
        placement.sampai = new Date(data.penempatan.sampai);
      }
      await this.placementRepository.save(placement);
    }

    await this.lifecycleRepository.save({
      assetId: assetId,
      tahap: 'created',
      tanggal: new Date(),
      catatan: 'Asset created',
    });

    return this.findOne(assetId);
  }

  async update(id: string, data: any): Promise<Asset> {
    await this.findOne(id);

    const { spesifikasi, penanggungJawab, penempatan, ...assetData } = data;

    if (Object.keys(assetData).length > 0) {
      await this.assetRepository.update(id, assetData);
    }

    if (spesifikasi) {
      const existingSpec = await this.specificationRepository.findOne({
        where: { assetId: id },
      });

      if (existingSpec) {
        await this.specificationRepository.update(existingSpec.id, {
          brand: spesifikasi.brand,
          model: spesifikasi.model,
          catatan: spesifikasi.catatan,
        });

        if (spesifikasi.details) {
          await this.specDetailRepository.delete({ specId: existingSpec.id });
          const details = spesifikasi.details.map((detail: any) =>
            this.specDetailRepository.create({
              specId: existingSpec.id,
              atribut: detail.atribut,
              nilai: detail.nilai,
            }),
          );
          await this.specDetailRepository.save(details);
        }
      } else {
        const spec = this.specificationRepository.create({
          assetId: id,
          brand: spesifikasi.brand,
          model: spesifikasi.model,
          catatan: spesifikasi.catatan,
        });
        const savedSpecResult = await this.specificationRepository.save(spec);
        const savedSpec = Array.isArray(savedSpecResult)
          ? savedSpecResult[0]
          : savedSpecResult;
        const specId = savedSpec.id;

        if (spesifikasi.details) {
          const details = spesifikasi.details.map((detail: any) =>
            this.specDetailRepository.create({
              specId: specId,
              atribut: detail.atribut,
              nilai: detail.nilai,
            }),
          );
          await this.specDetailRepository.save(details);
        }
      }
    }

    if (penanggungJawab) {
      const pjArray = Array.isArray(penanggungJawab)
        ? penanggungJawab
        : [penanggungJawab];

      for (const pj of pjArray) {
        const responsibilityData: any = {
          assetId: id,
          nip: pj.nip,
          nama: pj.nama,
          jabatan: pj.jabatan,
          unitKerjaId: pj.unitKerjaId,
          tanggalMulai: pj.tanggalMulai
            ? new Date(pj.tanggalMulai)
            : new Date(),
        };

        if (pj.tanggalAkhir) {
          responsibilityData.tanggalAkhir = new Date(pj.tanggalAkhir);
        }

        const responsibility =
          this.responsibilityRepository.create(responsibilityData);
        await this.responsibilityRepository.save(responsibility);
      }
    }

    await this.lifecycleRepository.save({
      assetId: id,
      tahap: 'updated',
      tanggal: new Date(),
      catatan: 'Asset updated',
    });

    return this.findOne(id);
  }

  async remove(id: string) {
    const asset = await this.findOne(id);
    await this.assetRepository.remove(asset);
    return { message: 'Asset deleted successfully' };
  }

  async deleteSpecDetail(specDetailId: string) {
    const specDetail = await this.specDetailRepository.findOne({
      where: { id: specDetailId },
    });

    if (!specDetail) {
      throw new NotFoundException('Spec Detail not found');
    }

    await this.specDetailRepository.remove(specDetail);

    return { message: 'Spec Detail deleted successfully' };
  }

  async getLifecycle(assetId: string) {
    return this.lifecycleRepository.find({
      where: { assetId },
      order: { tanggal: 'DESC' },
    });
  }

  async getMaintenance(assetId: string) {
    return this.maintenanceRepository.find({
      where: { assetId },
      relations: ['jenisMaintenance'],
      order: { tanggalDijadwalkan: 'DESC' },
    });
  }

  async getMutations(assetId: string) {
    return this.mutationRepository.find({
      where: { assetId },
      relations: ['dariUnit', 'keUnit'],
      order: { tanggal: 'DESC' },
    });
  }

  async getDocuments(assetId: string) {
    return this.documentRepository.find({
      where: { assetId },
      relations: ['jenisDokumen'],
      order: { tanggal: 'DESC' },
    });
  }

  async getResponsibilities(assetId: string) {
    return this.responsibilityRepository.find({
      where: { assetId },
      relations: ['unitKerja'],
      order: { tanggalMulai: 'DESC' },
    });
  }
  
  async createResponsibility(
    assetId: string,
    data: Partial<AssetResponsibility>,
  ) {
    const responsibility = this.responsibilityRepository.create({
      ...data,
      assetId: assetId,
      nip: data.nip,
      nama: data.nama,
      jabatan: data.jabatan,
      unitKerjaId: data.unitKerjaId,
      tanggalMulai: data.tanggalMulai ? new Date(data.tanggalMulai) : undefined,
      tanggalAkhir: data.tanggalAkhir ? new Date(data.tanggalAkhir) : null,
    });

    await this.responsibilityRepository.save(responsibility);

    return this.responsibilityRepository.findOne({
      where: { id: responsibility.id },
      relations: ['unitKerja', 'asset'],
    });
  }

  async updateResponsibility(id: string, data: Partial<AssetResponsibility>) {
    const responsibility = await this.responsibilityRepository.findOne({
      where: { id },
    });

    if (!responsibility) {
      throw new NotFoundException('Asset responsibility not found');
    }

    const updateData: Partial<AssetResponsibility> = {};

    if (data.nip !== undefined) updateData.nip = data.nip;
    if (data.nama !== undefined) updateData.nama = data.nama;
    if (data.jabatan !== undefined) updateData.jabatan = data.jabatan;
    if (data.unitKerjaId !== undefined)
      updateData.unitKerjaId = data.unitKerjaId;
    if (data.tanggalMulai !== undefined)
      updateData.tanggalMulai = new Date(data.tanggalMulai);
    if (data.tanggalAkhir !== undefined)
      updateData.tanggalAkhir = data.tanggalAkhir
        ? new Date(data.tanggalAkhir)
        : null;

    await this.responsibilityRepository.update(id, updateData);

    return this.responsibilityRepository.findOne({
      where: { id },
      relations: ['unitKerja', 'asset'],
    });
  }

  async getPlacement(assetId: string) {
    return this.placementRepository.find({
      where: { assetId },
      relations: ['location'],
      order: { sejak: 'DESC' },
    });
  }

  async getCurrentPlacement(assetId: string) {
    return this.placementRepository.findOne({
      where: { assetId, sampai: IsNull() },
      relations: ['location'],
    });
  }

  async createPlacement(assetId: string, data: any) {
    const currentPlacement = await this.getCurrentPlacement(assetId);
    if (currentPlacement) {
      await this.placementRepository.update(currentPlacement.id, {
        sampai: new Date(),
      });
    }

    const placement = this.placementRepository.create({
      assetId,
      locationId: data.locationId,
      sejak: data.sejak ? new Date(data.sejak) : new Date(),
    });

    const savedPlacement = await this.placementRepository.save(placement);

    await this.lifecycleRepository.save({
      assetId,
      tahap: 'placement_change',
      tanggal: new Date(),
      catatan: `Asset moved to new location`,
    });

    return savedPlacement;
  }

  async updatePlacement(assetId: string, placementId: string, data: any) {
    await this.placementRepository.update(placementId, data);
    return this.placementRepository.findOne({ where: { id: placementId } });
  }

  async deletePlacement(assetId: string, placementId: string) {
    const placement = await this.placementRepository.findOne({
      where: { id: placementId, assetId },
    });
    if (!placement) {
      throw new NotFoundException('Placement not found');
    }
    await this.placementRepository.remove(placement);
    return { message: 'Placement deleted successfully' };
  }

  async getPlacementHistory(assetId: string) {
    return this.placementRepository.find({
      where: { assetId },
      relations: ['location'],
      order: { sejak: 'DESC' },
    });
  }

  async moveAsset(assetId: string, data: any) {
    const { fromLocationId, toLocationId, tanggalPindah, catatan } = data;

    const currentPlacement = await this.placementRepository.findOne({
      where: { assetId, locationId: fromLocationId, sampai: IsNull() },
    });

    if (!currentPlacement) {
      throw new NotFoundException('Current placement not found');
    }

    await this.placementRepository.update(currentPlacement.id, {
      sampai: new Date(tanggalPindah),
    });

    const newPlacement = this.placementRepository.create({
      assetId,
      locationId: toLocationId,
      sejak: new Date(tanggalPindah),
    });

    const savedPlacement = await this.placementRepository.save(newPlacement);

    await this.lifecycleRepository.save({
      assetId,
      tahap: 'moved',
      tanggal: new Date(tanggalPindah),
      catatan:
        catatan ||
        `Asset moved from location ${fromLocationId} to ${toLocationId}`,
    });

    return savedPlacement;
  }

  async getStatistics() {
    const total = await this.assetRepository.count();
    const aktif = await this.assetRepository.count({
      where: { status: 'aktif' as any },
    });
    const maintenance = await this.assetRepository.count({
      where: { status: 'maintenance' as any },
    });
    const rusak = await this.assetRepository.count({
      where: { status: 'rusak' as any },
    });
    const dihapus = await this.assetRepository.count({
      where: { status: 'dihapus' as any },
    });

    return {
      total,
      aktif,
      maintenance,
      rusak,
      dihapus,
    };
  }

  async getByType() {
    return this.assetRepository
      .createQueryBuilder('asset')
      .leftJoinAndSelect('asset.assetType', 'assetType')
      .select('assetType.nama', 'type')
      .addSelect('COUNT(asset.id)', 'count')
      .groupBy('assetType.id')
      .getRawMany();
  }
}
