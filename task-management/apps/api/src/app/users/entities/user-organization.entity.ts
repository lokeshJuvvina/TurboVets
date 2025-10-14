import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Role } from '@task-management/data';
import { User } from './user.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('user_organizations')
export class UserOrganization {
  @PrimaryColumn('uuid')
  userId!: string;

  @PrimaryColumn('uuid')
  organizationId!: string;

  @Column({
    type: 'text',
    default: Role.VIEWER,
  })
  role!: Role;

  @Column({
    type: 'boolean',
    default: true,
  })
  isActive!: boolean;

  @ManyToOne(() => User, (user) => user.userOrganizations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @ManyToOne(() => Organization, (org) => org.userOrganizations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organizationId' })
  organization!: Organization;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

