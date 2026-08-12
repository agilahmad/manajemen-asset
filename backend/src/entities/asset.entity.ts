import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, OneToOne, JoinColumn } from 'typeorm';
import { AssetType } from './asset-type.entity';
import { AssetSpecification } from './asset-specification.entity';
import { AssetResponsibility } from './asset-responsibility.entity';
import { AssetPlacement } from './asset-placement.entity';
import { AssetLifecycle } from './asset-lifecycle.entity';
import { AssetMaintenance } from './asset-maintenance.entity';
import { AssetMutation } from './asset-mutation.entity';
import { AssetDocument } from './asset-document.entity';

export enum AssetStatus {
  aktif = 'aktif',
  maintenance = 'maintenance',
  rusak = 'rusak',
  dihapus = 'dihapus',
}

@Entity('assets')
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'kode_aset', unique: true })
  kodeAset: string;

  @Column({ name: 'nama_aset' })
  namaAset: string;

  @Column({ name: 'nomor_seri', nullable: true })
  nomorSeri: string;

  @Column({ name: 'asset_type_id' })
  assetTypeId: string;

  @Column({ type: 'enum', enum: AssetStatus })
  status: AssetStatus;

  @Column()
  kondisi: string;

  @Column({ name: 'tahun_perolehan' })
  tahunPerolehan: number;

  @Column({ name: 'nilai_perolehan', type: 'decimal', precision: 15, scale: 2 })
  nilaiPerolehan: number;

  @Column({ name: 'sumber_anggaran' })
  sumberAnggaran: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => AssetType, type => type.assets)
  @JoinColumn({ name: 'asset_type_id' })
  assetType: AssetType;

  @OneToOne(() => AssetSpecification, spec => spec.asset)
  spesifikasi: AssetSpecification;

  @OneToMany(() => AssetResponsibility, resp => resp.asset)
  penanggungJawab: AssetResponsibility[];

  @OneToMany(() => AssetPlacement, placement => placement.asset)
  penempatan: AssetPlacement[];

  @OneToMany(() => AssetLifecycle, lifecycle => lifecycle.asset)
  lifecycle: AssetLifecycle[];

  @OneToMany(() => AssetMaintenance, maintenance => maintenance.asset)
  maintenance: AssetMaintenance[];

  @OneToMany(() => AssetMutation, mutation => mutation.asset)
  mutasi: AssetMutation[];

  @OneToMany(() => AssetDocument, doc => doc.asset)
  dokumen: AssetDocument[];
}