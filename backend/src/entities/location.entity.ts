import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { AssetPlacement } from './asset-placement.entity';

@Entity('locations')
export class Location {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  kode: string;

  @Column()
  nama: string;

  @Column({ name: 'parent_id', nullable: true })
  parentId: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Location, location => location.children)
  @JoinColumn({ name: 'parent_id' })
  parent: Location;

  @OneToMany(() => Location, location => location.parent)
  children: Location[];

  @OneToMany(() => AssetPlacement, placement => placement.location)
  placements: AssetPlacement[];
}