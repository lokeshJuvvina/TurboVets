import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { AuditService } from './audit.service';
import { AuditController } from './audit.controller';
import { OrganizationsModule } from '../organizations/organizations.module';
import { PermissionsGuard } from '@task-management/auth';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog]), OrganizationsModule],
  providers: [AuditService, PermissionsGuard],
  controllers: [AuditController],
  exports: [AuditService],
})
export class AuditModule {}

