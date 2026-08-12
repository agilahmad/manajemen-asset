import { Entity, Column, PrimaryGeneratedColumn, OneToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Asset } from './asset.entity';
import { AssetSpecDetail } from './asset-spec-detail.entity';

@Entity('asset_specifications')
export class AssetSpecification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'asset_id', unique: true })
  assetId: string;

  @Column()
  brand: string;

  @Column()
  model: string;

  @Column({ nullable: true })
  catatan: string;

  @OneToOne(() => Asset, asset => asset.spesifikasi, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @OneToMany(() => AssetSpecDetail, detail => detail.spec)
  details: AssetSpecDetail[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
    
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}