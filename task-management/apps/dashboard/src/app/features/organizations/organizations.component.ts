import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OrganizationsService, Organization, CreateOrganizationRequest, InviteUserRequest } from '../../core/services/organizations.service';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { ToastService } from '../../core/services/toast.service';
import { Role } from '@task-management/data';

@Component({
  selector: 'app-organizations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './organizations.component.html',
  styleUrls: ['./organizations.component.css'],
})
export class OrganizationsComponent {
  organizationsService = inject(OrganizationsService);
  authService = inject(AuthService);
  themeService = inject(ThemeService);
  toastService = inject(ToastService);

  organizations = signal<Organization[]>([]);
  organizationUsers = signal<{[orgId: string]: any[]}>({});
  loading = signal(false);
  error = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  showErrorDialog = signal(false);
  errorDialogMessage = signal<string>('');
  
  // Modal states
  showCreateModal = signal(false);
  showInviteModal = signal(false);
  selectedOrganizationId = signal<string | null>(null);
  
  // Members panel states
  showMembersPanel = signal(false);
  selectedOrgForMembers = signal<string | null>(null);
  selectedOrgName = signal<string>('');
  memberFilter = signal<'ALL' | 'OWNER' | 'ADMIN' | 'VIEWER'>('ALL');
  memberSearchTerm = signal<string>('');
  membersPanelCurrentPage = signal<number>(1);
  membersPanelItemsPerPage = 5; // 5 items per page to see pagination with 6 members

  // Parent organization pagination
  parentOrgCurrentPage = signal<number>(1);
  parentOrgItemsPerPage = 3; // 3 parent organizations per page

  // Child organization search
  childOrgSearchTerms = signal<{[parentOrgId: string]: string}>({});
  
  // Child organization pagination
  childOrgCurrentPage = signal<{[parentOrgId: string]: number}>({});
  childOrgItemsPerPage = 4; // 4 items per page

  // Form data
  newOrgName = '';
  inviteData = {
    email: '',
    name: '',
    password: '',
    role: Role.VIEWER,
  };
  deletingOrgId = signal<string | null>(null);

  ngOnInit() {
    this.loadOrganizations();
  }

  loadOrganizations() {
    this.loading.set(true);
    this.error.set(null);

    this.organizationsService.getOrganizations().subscribe({
      next: (orgs) => {
        this.organizations.set(orgs);
        this.loadUsersForOrganizations(orgs);
        this.loading.set(false);
      },
      error: (err) => {
        this.showError(err.error?.message || 'Failed to load organizations');
        this.toastService.error('Failed to load organizations');
        this.loading.set(false);
      },
    });
  }

  loadUsersForOrganizations(orgs: Organization[]) {
    const userPromises: Promise<any>[] = [];
    const orgIds: string[] = [];

    // Collect all organization IDs (including children)
    const collectOrgIds = (organizations: Organization[]) => {
      organizations.forEach(org => {
        orgIds.push(org.id);
        if (org.children) {
          collectOrgIds(org.children);
        }
      });
    };
    collectOrgIds(orgs);

    // Load users for each organization
    orgIds.forEach(orgId => {
      const promise = this.organizationsService.getOrganizationUsers(orgId).toPromise();
      if (promise) {
        userPromises.push(promise.then(users => ({ orgId, users })));
      }
    });

    // Wait for all user data to load
    Promise.all(userPromises).then(results => {
      const usersMap: {[orgId: string]: any[]} = {};
      results.forEach(({ orgId, users }) => {
        usersMap[orgId] = users;
      });
      this.organizationUsers.set(usersMap);
    }).catch(err => {
      console.error('Failed to load users for organizations:', err);
    });
  }

  openCreateModal(parentId?: string) {
    this.selectedOrganizationId.set(parentId || null);
    this.newOrgName = '';
    this.showCreateModal.set(true);
  }

  createOrganization() {
    if (!this.newOrgName.trim()) return;

    const data: CreateOrganizationRequest = {
      name: this.newOrgName,
      parentId: this.selectedOrganizationId() || undefined,
    };

    this.loading.set(true);
    
    const request = this.selectedOrganizationId()
      ? this.organizationsService.createChildOrganization(this.selectedOrganizationId()!, data)
      : this.organizationsService.createOrganization(data);

    request.subscribe({
      next: () => {
        this.loadOrganizations();
        this.showCreateModal.set(false);
        this.loading.set(false);
        // Show success toast based on whether it's a parent or child org
        if (this.selectedOrganizationId()) {
          this.toastService.success('Child organization created successfully!');
        } else {
          this.toastService.success('Organization created successfully!');
        }
      },
        error: (err) => {
          this.showError(err.error?.message || 'Failed to create organization');
          this.loading.set(false);
          this.toastService.error('Failed to create organization');
        },
    });
  }

  openInviteModal(organizationId: string) {
    this.selectedOrganizationId.set(organizationId);
    this.inviteData = {
      email: '',
      name: '',
      password: '',
      role: Role.VIEWER,
    };
    this.showInviteModal.set(true);
  }

  inviteUser() {
    if (!this.inviteData.email || !this.inviteData.name || !this.inviteData.password) return;

    const data: InviteUserRequest = {
      ...this.inviteData,
      organizationId: this.selectedOrganizationId()!,
    };

    this.loading.set(true);

    this.organizationsService.inviteUser(data).subscribe({
      next: (response) => {
        this.loadOrganizations();
        this.showInviteModal.set(false);
        this.loading.set(false);
        this.error.set(null);
        
        // Show appropriate message based on email delivery status
        if (response.emailSent) {
          this.toastService.success('User invited successfully! Credentials sent to email.');
        } else {
          this.toastService.warning('User invited successfully! However, email delivery failed. Please share credentials manually.');
        }
        
        // Clear the form
        this.inviteData = {
          email: '',
          name: '',
          password: '',
          role: Role.VIEWER,
        };
      },
      error: (err) => {
        this.showError(err.error?.message || 'Failed to invite user');
        this.loading.set(false);
        this.toastService.error('Failed to invite user');
      },
    });
  }

  closeModals() {
    this.showCreateModal.set(false);
    this.showInviteModal.set(false);
    this.selectedOrganizationId.set(null);
  }

  canCreateOrganization(): boolean {
    return this.authService.currentUser()?.role === Role.OWNER;
  }

  canInviteUsers(): boolean {
    const role = this.authService.currentUser()?.role;
    return role === Role.OWNER || role === Role.ADMIN;
  }

  canInviteToParent(): boolean {
    const role = this.authService.currentUser()?.role;
    return role === Role.OWNER;
  }

  canModifyUser(targetUser: any): boolean {
    const currentUser = this.authService.currentUser();
    const currentUserRole = currentUser?.role;
    const currentUserId = currentUser?.id;
    
    // Users cannot modify themselves
    if (currentUserId === targetUser.id) {
      return false;
    }
    
    // Owners can modify anyone (except themselves, handled above)
    if (currentUserRole === Role.OWNER) {
      return true;
    }
    
    // Admins cannot modify Owners
    if (currentUserRole === Role.ADMIN && targetUser.role === Role.OWNER) {
      return false;
    }
    
    // Admins can modify other Admins and Viewers
    if (currentUserRole === Role.ADMIN) {
      return true;
    }
    
    // Viewers cannot modify anyone
    return false;
  }

  getRoleOptions() {
    const currentUser = this.authService.currentUser();
    if (currentUser?.role === Role.OWNER) {
      return [
        { value: Role.VIEWER, label: 'Viewer' },
        { value: Role.ADMIN, label: 'Admin' },
      ];
    } else {
      // Admins can only assign Viewer role
      return [
        { value: Role.VIEWER, label: 'Viewer' },
      ];
    }
  }

  deleteOrganization(orgId: string) {
    if (confirm('Are you sure you want to delete this organization? This action cannot be undone.')) {
      this.deletingOrgId.set(orgId);
      this.error.set(null);

      this.organizationsService.deleteOrganization(orgId).subscribe({
        next: () => {
          this.successMessage.set('Organization deleted successfully!');
          this.toastService.success('Organization deleted successfully!');
          this.loadOrganizations();
          this.deletingOrgId.set(null);
        },
          error: (err) => {
          this.showError(err.error?.message || 'Failed to delete organization.');
          this.toastService.error('Failed to delete organization');
          this.deletingOrgId.set(null);
        },
      });
    }
  }

  // Members panel methods
  openMembersPanel(orgId: string, orgName: string) {
    this.selectedOrgForMembers.set(orgId);
    this.selectedOrgName.set(orgName);
    this.showMembersPanel.set(true);
    this.memberFilter.set('ALL');
    this.memberSearchTerm.set('');
    this.membersPanelCurrentPage.set(1);
  }

  closeMembersPanel() {
    this.showMembersPanel.set(false);
    this.selectedOrgForMembers.set(null);
    this.selectedOrgName.set('');
    this.memberFilter.set('ALL');
    this.memberSearchTerm.set('');
    this.membersPanelCurrentPage.set(1);
  }

  getFilteredMembers() {
    const orgId = this.selectedOrgForMembers();
    if (!orgId) return [];
    
    // Get the organization from the current organizations list
    const organization = this.findOrganizationById(orgId);
    if (!organization) return [];
    
    let members: any[] = [];
    
    // If this is a parent organization, collect users from all children
    if (!organization.parentId && organization.children && organization.children.length > 0) {
      // Collect direct users from parent and attach org names
      const directUsers = (this.organizationUsers()[orgId] || []).map((user: any) => ({
        ...user,
        childOrgName: organization.name,
        parentOrgName: null
      }));
      members = [...directUsers];
      
      // Collect users from all child organizations and attach org names
      organization.children.forEach((child: any) => {
        const childUsers = (this.organizationUsers()[child.id] || []).map((user: any) => ({
          ...user,
          childOrgName: child.name,
          parentOrgName: organization.name
        }));
        members = [...members, ...childUsers];
      });
    } else {
      // For child organizations, show direct users AND parent org users
      const parentOrg = this.findParentOrganization(organization);
      
      // Get direct child org users
      members = (this.organizationUsers()[orgId] || []).map((user: any) => ({
        ...user,
        childOrgName: organization.name,
        parentOrgName: parentOrg?.name || null
      }));
      
      // Also include parent org users (especially owners)
      if (parentOrg) {
        const parentUsers = (this.organizationUsers()[parentOrg.id] || []).map((user: any) => ({
          ...user,
          childOrgName: parentOrg.name,
          parentOrgName: null
        }));
        members = [...parentUsers, ...members];
      }
    }
    
    // Apply role filter
    if (this.memberFilter() !== 'ALL') {
      members = members.filter(user => user.role === this.memberFilter());
    }
    
    // Apply search filter
    const searchTerm = this.memberSearchTerm().toLowerCase();
    if (searchTerm) {
      members = members.filter(user => 
        user.name.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm)
      );
    }
    
    return members;
  }

  findParentOrganization(childOrg: any): any {
    if (!childOrg.parentId) return null;
    return this.findOrganizationById(childOrg.parentId);
  }

  findOrganizationById(orgId: string): any {
    const findInOrganizations = (orgs: any[]): any => {
      for (const org of orgs) {
        if (org.id === orgId) {
          return org;
        }
        if (org.children && org.children.length > 0) {
          const found = findInOrganizations(org.children);
          if (found) return found;
        }
      }
      return null;
    };
    return findInOrganizations(this.organizations());
  }

  getRoleCounts(orgId: string) {
    const organization = this.findOrganizationById(orgId);
    let users = this.organizationUsers()[orgId] || [];
    
    // If this is a child organization, include parent org users
    if (organization && organization.parentId) {
      const parentUsers = this.organizationUsers()[organization.parentId] || [];
      users = [...parentUsers, ...users];
    }
    
    return {
      total: users.length,
      owners: users.filter(u => u.role === Role.OWNER).length,
      admins: users.filter(u => u.role === Role.ADMIN).length,
      viewers: users.filter(u => u.role === Role.VIEWER).length,
    };
  }

  deleteUser(userId: string) {
    if (confirm('Are you sure you want to remove this user from the organization?')) {
      this.loading.set(true);
      this.organizationsService.deleteUser(userId).subscribe({
        next: () => {
          this.successMessage.set('User removed successfully!');
          this.toastService.success('User removed successfully!');
          this.loadOrganizations();
          this.loading.set(false);
        },
        error: (err) => {
          this.showError(err.error?.message || 'Failed to remove user');
          this.toastService.error('Failed to remove user');
          this.loading.set(false);
        },
      });
    }
  }

  toggleUserAccess(member: any) {
    const action = member.isActive ? 'restrict' : 'restore';
    const message = member.isActive 
      ? `Are you sure you want to restrict access for ${member.name}? They won't be able to login to this organization.`
      : `Are you sure you want to restore access for ${member.name}?`;
    
    if (confirm(message)) {
      this.loading.set(true);
      this.organizationsService.toggleUserAccess(member.id, member.organizationId).subscribe({
        next: (response) => {
          this.successMessage.set(response.message || `User access ${action}ed successfully!`);
          this.toastService.success(`User access ${action}ed successfully!`);
          this.loadOrganizations();
          this.loading.set(false);
        },
        error: (err) => {
          this.showError(err.error?.message || `Failed to ${action} user access`);
          this.toastService.error(`Failed to ${action} user access`);
          this.loading.set(false);
        },
      });
    }
  }

  // Child organization search methods
  getChildSearchTerm(parentOrgId: string): string {
    return this.childOrgSearchTerms()[parentOrgId] || '';
  }

  setChildSearchTerm(parentOrgId: string, term: string) {
    const currentTerms = this.childOrgSearchTerms();
    this.childOrgSearchTerms.set({
      ...currentTerms,
      [parentOrgId]: term
    });
  }

  getFilteredChildren(org: Organization): Organization[] {
    if (!org.children || org.children.length === 0) return [];
    
    const searchTerm = this.getChildSearchTerm(org.id).toLowerCase().trim();
    if (!searchTerm) return org.children;
    
    return org.children.filter(child => 
      child.name.toLowerCase().includes(searchTerm)
    );
  }

  // Pagination methods
  getCurrentPage(parentOrgId: string): number {
    return this.childOrgCurrentPage()[parentOrgId] || 1;
  }

  setCurrentPage(parentOrgId: string, page: number) {
    const currentPages = this.childOrgCurrentPage();
    this.childOrgCurrentPage.set({
      ...currentPages,
      [parentOrgId]: page
    });
  }

  getPaginatedChildren(org: Organization): Organization[] {
    const filteredChildren = this.getFilteredChildren(org);
    const currentPage = this.getCurrentPage(org.id);
    const startIndex = (currentPage - 1) * this.childOrgItemsPerPage;
    const endIndex = startIndex + this.childOrgItemsPerPage;
    
    return filteredChildren.slice(startIndex, endIndex);
  }

  getTotalPages(org: Organization): number {
    const filteredChildren = this.getFilteredChildren(org);
    return Math.ceil(filteredChildren.length / this.childOrgItemsPerPage);
  }

  goToPage(parentOrgId: string, page: number) {
    this.setCurrentPage(parentOrgId, page);
  }

  nextPage(org: Organization) {
    const currentPage = this.getCurrentPage(org.id);
    const totalPages = this.getTotalPages(org);
    if (currentPage < totalPages) {
      this.setCurrentPage(org.id, currentPage + 1);
    }
  }

  previousPage(org: Organization) {
    const currentPage = this.getCurrentPage(org.id);
    if (currentPage > 1) {
      this.setCurrentPage(org.id, currentPage - 1);
    }
  }

  getPageNumbers(org: Organization): number[] {
    const totalPages = this.getTotalPages(org);
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  // Members panel pagination methods
  getPaginatedMembers(): any[] {
    const allMembers = this.getFilteredMembers();
    const currentPage = this.membersPanelCurrentPage();
    const startIndex = (currentPage - 1) * this.membersPanelItemsPerPage;
    const endIndex = startIndex + this.membersPanelItemsPerPage;
    
    return allMembers.slice(startIndex, endIndex);
  }

  getMembersTotalPages(): number {
    const allMembers = this.getFilteredMembers();
    return Math.ceil(allMembers.length / this.membersPanelItemsPerPage);
  }

  goToMembersPage(page: number) {
    this.membersPanelCurrentPage.set(page);
  }

  nextMembersPage() {
    const currentPage = this.membersPanelCurrentPage();
    const totalPages = this.getMembersTotalPages();
    if (currentPage < totalPages) {
      this.membersPanelCurrentPage.set(currentPage + 1);
    }
  }

  previousMembersPage() {
    const currentPage = this.membersPanelCurrentPage();
    if (currentPage > 1) {
      this.membersPanelCurrentPage.set(currentPage - 1);
    }
  }

  getMembersPageNumbers(): number[] {
    const totalPages = this.getMembersTotalPages();
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  // Parent organization pagination methods
  getParentOrganizations(): Organization[] {
    const allOrgs = this.organizations();
    const currentUser = this.authService.currentUser();
    
    // Backend now returns only the hierarchies the user has access to
    // So for both Owner and Admin, just return all root-level orgs
    // (Backend filters based on user's role and assigned organizations)
    return allOrgs.filter(org => !org.parentId);
  }

  getPaginatedParentOrganizations(): Organization[] {
    const parentOrgs = this.getParentOrganizations();
    const currentPage = this.parentOrgCurrentPage();
    const startIndex = (currentPage - 1) * this.parentOrgItemsPerPage;
    const endIndex = startIndex + this.parentOrgItemsPerPage;
    
    return parentOrgs.slice(startIndex, endIndex);
  }

  getParentTotalPages(): number {
    const parentOrgs = this.getParentOrganizations();
    return Math.ceil(parentOrgs.length / this.parentOrgItemsPerPage);
  }

  goToParentPage(page: number) {
    this.parentOrgCurrentPage.set(page);
  }

  nextParentPage() {
    const currentPage = this.parentOrgCurrentPage();
    const totalPages = this.getParentTotalPages();
    if (currentPage < totalPages) {
      this.parentOrgCurrentPage.set(currentPage + 1);
    }
  }

  previousParentPage() {
    const currentPage = this.parentOrgCurrentPage();
    if (currentPage > 1) {
      this.parentOrgCurrentPage.set(currentPage - 1);
    }
  }

  getParentPageNumbers(): number[] {
    const totalPages = this.getParentTotalPages();
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  showError(message: string) {
    this.errorDialogMessage.set(message);
    this.showErrorDialog.set(true);
  }

  closeErrorDialog() {
    this.showErrorDialog.set(false);
    this.errorDialogMessage.set('');
    this.error.set(null);
  }
}
