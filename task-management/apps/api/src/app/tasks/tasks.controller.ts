import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Query,
  Request,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { AuditService } from '../audit/audit.service';
import { JwtAuthGuard, Permissions, PermissionsGuard, CurrentUser } from '@task-management/auth';
import { CreateTaskDto, UpdateTaskDto, Permission, IUser, TaskFilterDto } from '@task-management/data';

@Controller('tasks')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
    private readonly auditService: AuditService,
  ) {}

  @Post()
  @Permissions(Permission.CREATE_TASK)
  async create(
    @Body() createTaskDto: CreateTaskDto,
    @CurrentUser() user: IUser,
    @Request() req: any,
  ) {
    const task = await this.tasksService.create(createTaskDto, user);

    await this.auditService.log({
      action: 'CREATE_TASK',
      entityType: 'Task',
      entityId: task.id,
      userId: user.id,
      organizationId: user.organizationId,
      metadata: { taskTitle: task.title },
      ipAddress: req.ip || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
    });

    return task;
  }

  @Get()
  @Permissions(Permission.READ_TASK)
  async findAll(
    @CurrentUser() user: IUser,
    @Query() filter: TaskFilterDto,
  ) {
    return this.tasksService.findAll(user, filter);
  }

  @Get(':id')
  @Permissions(Permission.READ_TASK)
  async findOne(@Param('id') id: string, @CurrentUser() user: IUser) {
    return this.tasksService.findOne(id, user);
  }

  @Put(':id')
  @Permissions(Permission.UPDATE_TASK)
  async update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentUser() user: IUser,
    @Request() req: any,
  ) {
    const task = await this.tasksService.update(id, updateTaskDto, user);

    await this.auditService.log({
      action: 'UPDATE_TASK',
      entityType: 'Task',
      entityId: task.id,
      userId: user.id,
      organizationId: user.organizationId,
      metadata: { changes: updateTaskDto },
      ipAddress: req.ip || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
    });

    return task;
  }

  @Delete(':id')
  @Permissions(Permission.DELETE_TASK)
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: IUser,
    @Request() req: any,
  ) {
    const task = await this.tasksService.findOne(id, user);
    
    await this.tasksService.remove(id, user);

    await this.auditService.log({
      action: 'DELETE_TASK',
      entityType: 'Task',
      entityId: task.id,
      userId: user.id,
      organizationId: user.organizationId,
      metadata: { taskTitle: task.title },
      ipAddress: req.ip || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
    });

    return { message: 'Task deleted successfully' };
  }
}

