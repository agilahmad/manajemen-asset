import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Asset } from './asset.entity';
import { UnitKerja } from './unit-kerja.entity';

@Entity('asset_mutations')
export class AssetMutation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'asset_id' })
  assetId: string;

  @Column({ name: 'dari_unit_id' })
  dariUnitId: string;

  @Column({ name: 'ke_unit_id' })
  keUnitId: string;

  @Column()
  tanggal: Date;

  @Column({ name: 'nomor_dokumen', nullable: true })
  nomorDokumen: string;

  @Column({ nullable: true })
  catatan: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
    
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Asset, asset => asset.mutasi, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @ManyToOne(() => UnitKerja, unit => unit.mutationsFrom)
  @JoinColumn({ name: 'dari_unit_id' })
  dariUnit: UnitKerja;

  @ManyToOne(() => UnitKerja, unit => unit.mutationsTo)
  @JoinColumn({ name: 'ke_unit_id' })
  keUnit: UnitKerja;
}