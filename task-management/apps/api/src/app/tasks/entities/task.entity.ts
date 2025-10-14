import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { TaskStatus, TaskPriority } from '@task-management/data';
import { User } from '../../users/entities/user.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column('text')
  description!: string;

  @Column({
    type: 'text',
    default: TaskStatus.TODO,
  })
  status!: TaskStatus;

  @Column({
    type: 'text',
    default: TaskPriority.MEDIUM,
  })
  priority!: TaskPriority;

  @Column({ nullable: true, type: 'datetime' })
  dueDate!: Date | null;

  @Column({ default: 0 })
  order!: number;

  @Column({ nullable: true, type: 'uuid' })
  assigneeId!: string | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigneeId' })
  assignee!: User | null;

  @Column({ nullable: true, type: 'int' })
  storyPoints!: number | null;

  @Column({ nullable: true, type: 'text' })
  epic!: string | null;

  @Column({ nullable: true, type: 'text' })
  labels!: string | null;

  @Column('uuid')
  ownerId!: string;

  @ManyToOne(() => User, (user) => user.tasks)
  @JoinColumn({ name: 'ownerId' })
  owner!: User;

  @Column('uuid')
  organizationId!: string;

  @ManyToOne(() => Organization, (org) => org.tasks)
  @JoinColumn({ name: 'organizationId' })
  organization!: Organization;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

