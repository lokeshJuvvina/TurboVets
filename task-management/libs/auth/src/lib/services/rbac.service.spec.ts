import { RbacService } from './rbac.service';
import { Role } from '@task-management/data';

describe('RbacService', () => {
  let service: RbacService;

  beforeEach(() => {
    service = new RbacService();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('canAccessResource', () => {
    it('should allow OWNER to access resources in child organizations', () => {
      const context = {
        userId: 'user-1',
        role: Role.OWNER,
        organizationId: 'org-1',
        organizationHierarchy: ['org-2', 'org-3'],
      };

      const resource = {
        id: 'task-1',
        ownerId: 'user-2',
        organizationId: 'org-2',
      };

      expect(service.canAccessResource(context, resource)).toBe(true);
    });

    it('should allow ADMIN to access resources in their organization', () => {
      const context = {
        userId: 'user-1',
        role: Role.ADMIN,
        organizationId: 'org-1',
      };

      const resource = {
        id: 'task-1',
        ownerId: 'user-2',
        organizationId: 'org-1',
      };

      expect(service.canAccessResource(context, resource)).toBe(true);
    });

    it('should deny ADMIN access to resources in other organizations', () => {
      const context = {
        userId: 'user-1',
        role: Role.ADMIN,
        organizationId: 'org-1',
      };

      const resource = {
        id: 'task-1',
        ownerId: 'user-2',
        organizationId: 'org-2',
      };

      expect(service.canAccessResource(context, resource)).toBe(false);
    });

    it('should allow VIEWER to access their own resources', () => {
      const context = {
        userId: 'user-1',
        role: Role.VIEWER,
        organizationId: 'org-1',
      };

      const resource = {
        id: 'task-1',
        ownerId: 'user-1',
        organizationId: 'org-1',
      };

      expect(service.canAccessResource(context, resource)).toBe(true);
    });

    it('should deny VIEWER access to resources owned by others', () => {
      const context = {
        userId: 'user-1',
        role: Role.VIEWER,
        organizationId: 'org-1',
      };

      const resource = {
        id: 'task-1',
        ownerId: 'user-2',
        organizationId: 'org-1',
      };

      expect(service.canAccessResource(context, resource)).toBe(false);
    });
  });

  describe('getAccessibleOrganizations', () => {
    it('should return all organizations for OWNER', () => {
      const context = {
        userId: 'user-1',
        role: Role.OWNER,
        organizationId: 'org-1',
        organizationHierarchy: ['org-2', 'org-3'],
      };

      const result = service.getAccessibleOrganizations(context);

      expect(result).toEqual(['org-1', 'org-2', 'org-3']);
    });

    it('should return only current organization for non-OWNER', () => {
      const context = {
        userId: 'user-1',
        role: Role.ADMIN,
        organizationId: 'org-1',
      };

      const result = service.getAccessibleOrganizations(context);

      expect(result).toEqual(['org-1']);
    });
  });
});

