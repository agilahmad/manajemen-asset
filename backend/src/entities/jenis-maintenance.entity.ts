import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { AssetMaintenance } from './asset-maintenance.entity';

@Entity('jenis_maintenance')
export class JenisMaintenance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  kode: string;

  @Column()
  nama: string;

  @Column({ type: 'text', nullable: true })
  deskripsi: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => AssetMaintenance, maintenance => maintenance.jenisMaintenance)
  assetMaintenances: AssetMaintenance[];
}