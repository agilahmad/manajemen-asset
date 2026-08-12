import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { AssetSpecification } from './asset-specification.entity';

@Entity('asset_spec_details')
export class AssetSpecDetail {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'spec_id' })
  specId: string;

  @Column()
  atribut: string;

  @Column()
  nilai: string;

  @ManyToOne(() => AssetSpecification, spec => spec.details, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'spec_id' })
  spec: AssetSpecification;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
    
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}