import { Entity, Column, PrimaryGeneratedColumn, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { UserRole } from './user-role.entity';
import { RolePermission } from './role-permission.entity';

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column()
  resource: string;

  @Column()
  action: string;

  @OneToMany(() => RolePermission, rolePermission => rolePermission.permission)
  roles: RolePermission[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
    
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
