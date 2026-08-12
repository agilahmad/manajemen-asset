import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn} from 'typeorm';
import { User } from './user.entity';
import { AssetResponsibility } from './asset-responsibility.entity';
import { AssetMutation } from './asset-mutation.entity';

@Entity('unit_kerja')
export class UnitKerja {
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

  @ManyToOne(() => UnitKerja, unit => unit.children)
  @JoinColumn({ name: 'parent_id' })
  parent: UnitKerja;

  @OneToMany(() => UnitKerja, unit => unit.parent)
  children: UnitKerja[];

  @OneToMany(() => User, user => user.unitKerja)
  users: User[];

  @OneToMany(() => AssetResponsibility, resp => resp.unitKerja)
  responsibilities: AssetResponsibility[];

  @OneToMany(() => AssetMutation, mutation => mutation.dariUnit)
  mutationsFrom: AssetMutation[];

  @OneToMany(() => AssetMutation, mutation => mutation.keUnit)
  mutationsTo: AssetMutation[];
}
