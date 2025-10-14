import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Task } from './entities/task.entity';
import { CreateTaskDto, UpdateTaskDto, TaskStatus, IUser, TaskFilterDto, Role } from '@task-management/data';
import { RbacService } from '@task-management/auth';
import { OrganizationsService } from '../organizations/organizations.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    private rbacService: RbacService,
    private organizationsService: OrganizationsService,
    private usersService: UsersService,
  ) {}

  async create(createTaskDto: CreateTaskDto, user: IUser): Promise<Task> {
    console.log('Task creation - User:', user.id, 'Role:', user.role);
    console.log('Task creation - DTO:', createTaskDto);
    
    // Owner can create tasks in any organization
    // Admin can create tasks in any organization they're assigned to
    // Viewer creates tasks in any organization they're assigned to
    let targetOrgId = user.organizationId;
    
    if (createTaskDto.organizationId && user.role === Role.OWNER) {
      // Owner can specify any organization
      targetOrgId = createTaskDto.organizationId;
    } else if (createTaskDto.organizationId && (user.role === Role.ADMIN || user.role === Role.VIEWER)) {
      // Admin/Viewer can only create tasks in organizations they're assigned to
      const fullUser = await this.usersService.findById(user.id);
      const assignedOrgIds = fullUser?.userOrganizations?.map(uo => uo.organizationId) || [];
      
      if (!assignedOrgIds.includes(createTaskDto.organizationId)) {
        throw new ForbiddenException('You can only create tasks in organizations you are assigned to');
      }
      targetOrgId = createTaskDto.organizationId;
    }

    const task = this.tasksRepository.create({
      ...createTaskDto,
      status: createTaskDto.status || TaskStatus.TODO,
      ownerId: user.id,
      organizationId: targetOrgId,
    });

    console.log('Task being created with organizationId:', targetOrgId);
    const savedTask = await this.tasksRepository.save(task);
    console.log('Task created successfully:', savedTask.id, 'in org:', savedTask.organizationId);
    return savedTask;
  }

  async findAll(user: IUser, filter?: TaskFilterDto): Promise<Task[]> {
    let accessibleOrgs: string[] = [];

    console.log('findAll called - user:', user.id, 'role:', user.role, 'filter:', filter);

    // If a specific organizationId filter is provided, use only that
    if (filter?.organizationId) {
      console.log('Filtering by specific organizationId:', filter.organizationId);
      // Verify user has access to this organization
      const fullUser = await this.usersService.findById(user.id);
      const assignedOrgIds = fullUser?.userOrganizations?.map(uo => uo.organizationId) || [];
      console.log('User assigned orgs:', assignedOrgIds);
      
      if (user.role === Role.OWNER || assignedOrgIds.includes(filter.organizationId)) {
        accessibleOrgs = [filter.organizationId];
        console.log('User has access, using org:', accessibleOrgs);
      } else {
        // User doesn't have access to this org, return empty
        console.log('User does NOT have access to this org');
        return [];
      }
    } else {
      console.log('No specific org filter, getting all accessible orgs');
      // No specific org filter, get all accessible orgs
      if (user.role === Role.OWNER) {
        // Owner can see all organizations
        const childOrgs = await this.organizationsService.getChildOrganizations(user.organizationId);
        accessibleOrgs = [user.organizationId, ...childOrgs];
      } else {
        // Admin/Viewer can see tasks from all their assigned organizations
        const fullUser = await this.usersService.findById(user.id);
        accessibleOrgs = fullUser?.userOrganizations?.map(uo => uo.organizationId) || [];
      }
      console.log('Accessible orgs:', accessibleOrgs);
    }

    const query = this.tasksRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.owner', 'owner')
      .leftJoinAndSelect('task.assignee', 'assignee')
      .leftJoinAndSelect('task.organization', 'organization')
      .where('task.organizationId IN (:...organizationIds)', {
        organizationIds: accessibleOrgs.length > 0 ? accessibleOrgs : [''],
      });

    if (filter?.status) {
      query.andWhere('task.status = :status', { status: filter.status });
    }

    if (filter?.priority) {
      query.andWhere('task.priority = :priority', { priority: filter.priority });
    }


    if (filter?.search) {
      query.andWhere(
        '(task.title LIKE :search OR task.description LIKE :search)',
        { search: `%${filter.search}%` },
      );
    }

    query.orderBy('task.order', 'ASC').addOrderBy('task.createdAt', 'DESC');

    const tasks = await query.getMany();
    console.log('Returning', tasks.length, 'tasks');
    return tasks;
  }

  async findOne(id: string, user: IUser): Promise<Task> {
    const task = await this.tasksRepository.findOne({
      where: { id },
      relations: ['owner', 'organization'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const childOrgs = await this.organizationsService.getChildOrganizations(
      user.organizationId,
    );

    const canAccess = this.rbacService.canAccessResource(
      {
        userId: user.id,
        role: user.role,
        organizationId: user.organizationId,
        organizationHierarchy: childOrgs,
      },
      {
        id: task.id,
        ownerId: task.ownerId,
        organizationId: task.organizationId,
      },
    );

    if (!canAccess) {
      throw new ForbiddenException('Access denied to this task');
    }

    return task;
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    user: IUser,
  ): Promise<Task> {
    const task = await this.findOne(id, user);

    Object.assign(task, updateTaskDto);

    return this.tasksRepository.save(task);
  }

  async remove(id: string, user: IUser): Promise<void> {
    const task = await this.findOne(id, user);
    await this.tasksRepository.remove(task);
  }
}

