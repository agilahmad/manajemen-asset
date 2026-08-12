import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Asset } from './asset.entity';
import { JenisMaintenance } from './jenis-maintenance.entity';

export enum MaintenanceStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  OVERDUE = 'overdue',
}

@Entity('asset_maintenances')
export class AssetMaintenance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'asset_id' })
  assetId: string;

  @Column({ name: 'jenis_maintenance_id' })
  jenisMaintenanceId: string;

  @Column({ type: 'enum', enum: MaintenanceStatus, default: MaintenanceStatus.SCHEDULED })
  status: MaintenanceStatus;

  @Column({ name: 'tanggal_dijadwalkan' })
  tanggalDijadwalkan: Date;

  @Column({ name: 'tanggal_pelaksanaan', nullable: true })
  tanggalPelaksanaan: Date;

  @Column({ name: 'tanggal_selesai', nullable: true })
  tanggalSelesai: Date;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  biaya: number;

  @Column({ nullable: true })
  penyedia: string;

  @Column({ type: 'text', nullable: true })
  catatan: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Asset, asset => asset.maintenance, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @ManyToOne(() => JenisMaintenance, jenis => jenis.assetMaintenances)
  @JoinColumn({ name: 'jenis_maintenance_id' })
  jenisMaintenance: JenisMaintenance;
}