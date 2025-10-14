import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from './entities/task.entity';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { AuditModule } from '../audit/audit.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { UsersModule } from '../users/users.module';
import { RbacService, PermissionsGuard } from '@task-management/auth';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task]),
    AuditModule,
    OrganizationsModule,
    forwardRef(() => UsersModule),
  ],
  controllers: [TasksController],
  providers: [TasksService, RbacService, PermissionsGuard],
})
export class TasksModule {}

