import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Asset } from './asset.entity';
import { UnitKerja } from './unit-kerja.entity';

@Entity('asset_responsibilities')
export class AssetResponsibility {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'asset_id' })
  assetId: string;

  @Column()
  nip: string;

  @Column()
  nama: string;

  @Column()
  jabatan: string;

  @Column({ name: 'unit_kerja_id' })
  unitKerjaId: string;

  @Column({ type: 'timestamp', name: 'tanggal_mulai' })
  tanggalMulai: Date;

  @Column({ type: 'timestamp', name: 'tanggal_akhir', nullable: true })
  tanggalAkhir: Date | null;

  @ManyToOne(() => Asset, asset => asset.penanggungJawab, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @ManyToOne(() => UnitKerja, unit => unit.responsibilities)
  @JoinColumn({ name: 'unit_kerja_id' })
  unitKerja: UnitKerja;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
  
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}