import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { AssetDocument } from './asset-document.entity';

@Entity('jenis_dokumen')
export class JenisDokumen {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  kode: string;

  @Column()
  nama: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => AssetDocument, doc => doc.jenisDokumen)
  documents: AssetDocument[];
}