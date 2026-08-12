import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { UnitKerja } from './unit-kerja.entity';
import { UserRole } from './user-role.entity';
import { ActivityLog } from './user-activity-log.entity';

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ type: 'enum', enum: UserStatus, default: UserStatus.ACTIVE })
  status: UserStatus;

  @Column()
  nip: string;

  @Column({ name: 'nama_lengkap' })
  namaLengkap: string;

  @Column({ nullable: true })
  jabatan: string;

  @Column({ name: 'unit_kerja_id', nullable: true })
  unitKerjaId: string;

  @Column({ name: 'last_login', nullable: true })
  lastLogin: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => UnitKerja, unitKerja => unitKerja.users)
  @JoinColumn({ name: 'unit_kerja_id' })
  unitKerja: UnitKerja;

  @OneToMany(() => UserRole, userRole => userRole.user)
  roles: UserRole[];

  @OneToMany(() => ActivityLog, log => log.user)
  activityLogs: ActivityLog[];
}