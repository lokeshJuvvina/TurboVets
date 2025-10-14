import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, Permissions, CurrentUser, PermissionsGuard } from '@task-management/auth';
import { Permission, IUser } from '@task-management/data';
import { AuditService } from './audit.service';
import { OrganizationsService } from '../organizations/organizations.service';

@Controller('audit-log')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AuditController {
  constructor(
    private readonly auditService: AuditService,
    private readonly organizationsService: OrganizationsService,
  ) {}

  @Get()
  @Permissions(Permission.VIEW_AUDIT_LOG)
  async getAuditLogs(@CurrentUser() user: IUser) {
    const childOrgs = await this.organizationsService.getChildOrganizations(
      user.organizationId,
    );
    
    const organizationIds = [user.organizationId, ...childOrgs];
    
    return this.auditService.findAll(organizationIds);
  }
}

