import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permission, Role } from '@task-management/data';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    
    if (!user) {
      return false;
    }

    const userPermissions = this.getPermissionsForRole(user.role);
    
    return requiredPermissions.every(permission =>
      userPermissions.includes(permission),
    );
  }

  private getPermissionsForRole(role: Role): Permission[] {
    const permissionMap: Record<Role, Permission[]> = {
      [Role.OWNER]: [
        Permission.CREATE_TASK,
        Permission.READ_TASK,
        Permission.UPDATE_TASK,
        Permission.DELETE_TASK,
        Permission.VIEW_AUDIT_LOG,
        Permission.MANAGE_USERS,
      ],
      [Role.ADMIN]: [
        Permission.CREATE_TASK,
        Permission.READ_TASK,
        Permission.UPDATE_TASK,
        Permission.DELETE_TASK,
        Permission.VIEW_AUDIT_LOG,
      ],
      [Role.VIEWER]: [
        Permission.READ_TASK,
        Permission.CREATE_TASK,
        Permission.UPDATE_TASK,
      ],
    };

    return permissionMap[role] || [];
  }
}

