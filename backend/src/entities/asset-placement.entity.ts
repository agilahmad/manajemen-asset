import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Asset } from './asset.entity';
import { Location } from './location.entity';

@Entity('asset_placements')
export class AssetPlacement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'asset_id' })
  assetId: string;

  @Column({ name: 'location_id' })
  locationId: string;

  @Column()
  sejak: Date;

  @Column({ nullable: true })
  sampai: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
    
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Asset, asset => asset.penempatan, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @ManyToOne(() => Location, location => location.placements)
  @JoinColumn({ name: 'location_id' })
  location: Location;
}