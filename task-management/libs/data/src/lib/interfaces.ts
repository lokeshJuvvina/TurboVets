import { Role, TaskStatus, TaskPriority } from './enums';

export interface IUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  organizationId: string;
  organization?: IOrganization;
  organizations?: Array<{
    organizationId: string;
    role: Role;
    organization?: IOrganization;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrganization {
  id: string;
  name: string;
  parentId: string | null;
  parent?: IOrganization;
  children?: IOrganization[];
  users?: IUser[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ITask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  order: number;
  assigneeId: string | null;
  assignee?: IUser | null;
  storyPoints: number | null;
  epic: string | null;
  labels: string | null;
  ownerId: string;
  owner?: IUser;
  organizationId: string;
  organization?: IOrganization;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  userId: string;
  user?: IUser;
  organizationId: string;
  metadata: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}

export interface IAuthResponse {
  accessToken: string;
  user: IUser;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface IJwtPayload {
  sub: string;
  email: string;
  role: Role;
  organizationId: string;
}

