import { Injectable } from '@nestjs/common';
import { Role } from '@task-management/data';

export interface AccessContext {
  userId: string;
  role: Role;
  organizationId: string;
  organizationHierarchy?: string[];
}

export interface Resource {
  id: string;
  ownerId?: string;
  organizationId: string;
}

@Injectable()
export class RbacService {
  /**
   * Check if user can access a resource based on ownership and organization hierarchy
   */
  canAccessResource(context: AccessContext, resource: Resource): boolean {
    // Owner role has access to everything in their organization and child organizations
    if (context.role === Role.OWNER) {
      return this.isInOrganizationHierarchy(
        context.organizationId,
        resource.organizationId,
        context.organizationHierarchy || [],
      );
    }

    // Admin can access resources in their organization
    if (context.role === Role.ADMIN) {
      return context.organizationId === resource.organizationId;
    }

    // Viewer can only view resources they own or in their organization
    if (context.role === Role.VIEWER) {
      return (
        context.organizationId === resource.organizationId &&
        (!resource.ownerId || resource.ownerId === context.userId)
      );
    }

    return false;
  }

  /**
   * Check if target organization is in the hierarchy of the user's organization
   */
  private isInOrganizationHierarchy(
    userOrgId: string,
    targetOrgId: string,
    hierarchy: string[],
  ): boolean {
    if (userOrgId === targetOrgId) {
      return true;
    }

    return hierarchy.includes(targetOrgId);
  }

  /**
   * Get accessible organization IDs based on user's role and organization
   */
  getAccessibleOrganizations(context: AccessContext): string[] {
    if (context.role === Role.OWNER) {
      return [context.organizationId, ...(context.organizationHierarchy || [])];
    }

    return [context.organizationId];
  }
}

