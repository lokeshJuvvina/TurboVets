import { IsEmail, IsString, IsOptional, IsEnum, IsDateString, IsNumber, IsUUID, ValidateIf } from 'class-validator';
import { TaskStatus, TaskPriority } from './enums';

export class CreateTaskDto {
  @IsString()
  title!: string;

  @IsString()
  description!: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @IsOptional()
  @IsDateString()
  dueDate?: Date | null;

  @IsOptional()
  @ValidateIf((o) => o.assigneeId !== null)
  @IsUUID()
  assigneeId?: string | null;

  @IsOptional()
  @IsNumber()
  storyPoints?: number | null;

  @IsOptional()
  @IsString()
  epic?: string | null;

  @IsOptional()
  @IsString()
  labels?: string | null;

  @IsOptional()
  @IsString()
  organizationId?: string;
}

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @IsOptional()
  @IsDateString()
  dueDate?: Date | null;

  @IsOptional()
  @ValidateIf((o) => o.assigneeId !== null)
  @IsUUID()
  assigneeId?: string | null;

  @IsOptional()
  @IsNumber()
  storyPoints?: number | null;

  @IsOptional()
  @IsString()
  epic?: string | null;

  @IsOptional()
  @IsString()
  labels?: string | null;

  @IsOptional()
  order?: number;
}

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}


export class TaskFilterDto {
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  organizationId?: string;
}

export class CreateOrganizationDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  parentId?: string;
}

export class InviteUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  name!: string;

  @IsString()
  password!: string;

  @IsString()
  organizationId!: string;

  @IsOptional()
  @IsString()
  role?: string;
}

