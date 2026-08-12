import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn, UpdateDateColumn } from 'typeorm';
import { Asset } from './asset.entity';
import { JenisDokumen } from './jenis-dokumen.entity';

@Entity('asset_documents')
export class AssetDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'asset_id' })
  assetId: string;

  @Column({ name: 'jenis_dokumen_id' })
  jenisDokumenId: string;

  @Column({ name: 'nomor_dokumen' })
  nomorDokumen: string;

  @Column()
  tanggal: Date;

  @Column({ name: 'file_path' })
  filePath: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
 
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Asset, asset => asset.dokumen, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @ManyToOne(() => JenisDokumen, jenis => jenis.documents)
  @JoinColumn({ name: 'jenis_dokumen_id' })
  jenisDokumen: JenisDokumen;
}