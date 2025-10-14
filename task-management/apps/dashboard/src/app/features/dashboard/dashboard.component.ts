import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { AuthService } from '../../core/services/auth.service';
import { TasksService } from '../../core/services/tasks.service';
import { OrganizationsService } from '../../core/services/organizations.service';
import { ThemeService } from '../../core/services/theme.service';
import { ToastService } from '../../core/services/toast.service';
import { TaskCardComponent } from './components/task-card/task-card.component';
import { TaskModalComponent } from './components/task-modal/task-modal.component';
import { ITask, TaskStatus, TaskPriority, CreateTaskDto, Role } from '@task-management/data';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule, TaskCardComponent, TaskModalComponent, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  TaskStatus = TaskStatus;
  TaskPriority = TaskPriority;

  searchTerm = signal('');
  selectedPriority = signal<TaskPriority | 'ALL'>('ALL');
  selectedOrganization = signal<string | 'ALL'>('ALL');
  
  showModal = signal(false);
  editingTask = signal<ITask | null>(null);
  
  organizations = signal<any[]>([]);
  isOwner = signal(false);
  
  // For admin org selection
  userOrganizations = signal<any[]>([]);
  selectedDashboardOrgId = signal<string | null>(null);
  showOrgSelector = signal(false);

  // Helper method for checking if task belongs to selected org
  isTaskInSelectedOrg = (task: ITask): boolean => {
    const selectedOrgId = this.selectedOrganization();
    
    // If task directly belongs to selected org
    if (task.organizationId === selectedOrgId) {
      return true;
    }
    
    // If selected org is a parent, check if task belongs to any child
    const selectedOrg = this.organizations().find(o => o.id === selectedOrgId);
    if (selectedOrg && selectedOrg.childIds && selectedOrg.childIds.length > 0) {
      return selectedOrg.childIds.includes(task.organizationId);
    }
    
    return false;
  };

  todoTasks = computed(() => {
    let tasks = this.tasksService.tasks().filter(t => t.status === TaskStatus.TODO);
    if (this.selectedOrganization() !== 'ALL') {
      tasks = tasks.filter(t => this.isTaskInSelectedOrg(t));
    }
    return tasks;
  });
  
  inProgressTasks = computed(() => {
    let tasks = this.tasksService.tasks().filter(t => t.status === TaskStatus.IN_PROGRESS);
    if (this.selectedOrganization() !== 'ALL') {
      tasks = tasks.filter(t => this.isTaskInSelectedOrg(t));
    }
    return tasks;
  });
  
  doneTasks = computed(() => {
    let tasks = this.tasksService.tasks().filter(t => t.status === TaskStatus.DONE);
    if (this.selectedOrganization() !== 'ALL') {
      tasks = tasks.filter(t => this.isTaskInSelectedOrg(t));
    }
    return tasks;
  });

  constructor(
    public authService: AuthService,
    public tasksService: TasksService,
    private organizationsService: OrganizationsService,
    public themeService: ThemeService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.currentUser();
    this.isOwner.set(user?.role === Role.OWNER);
    
    if (this.isOwner()) {
      this.loadOrganizations();
      // Also set up dashboard selector for owners
      this.setupOwnerDashboardOrganizations();
    } else {
      // For Admin/Viewer, set up their organization selection
      this.setupUserOrganizations();
    }
    
    this.loadTasks();
  }
  
  setupUserOrganizations(): void {
    const user = this.authService.currentUser();
    console.log('setupUserOrganizations - user:', user);
    
    if (user && user.organizations) {
      console.log('User organizations:', user.organizations);
      this.userOrganizations.set(user.organizations);
      
      // If user has multiple organizations, show selector
      if (user.organizations.length > 1) {
        this.showOrgSelector.set(true);
        // Set first org as default
        this.selectedDashboardOrgId.set(user.organizations[0].organizationId);
        console.log('Multiple orgs - selected:', user.organizations[0].organizationId, 'showSelector:', true);
      } else if (user.organizations.length === 1) {
        // Single org, set it directly, no selector needed
        this.selectedDashboardOrgId.set(user.organizations[0].organizationId);
        this.showOrgSelector.set(false);
        console.log('Single org - selected:', user.organizations[0].organizationId, 'showSelector:', false);
      }
    } else {
      console.log('No user organizations found!');
    }
  }

  setupOwnerDashboardOrganizations(): void {
    // For owners, fetch all child organizations to populate the dashboard selector
    this.organizationsService.getOrganizations().subscribe({
      next: (orgs) => {
        console.log('Owner - all organizations:', orgs);
        
        // Build a list of all child organizations with their parent info
        const childOrgs: any[] = [];
        orgs.forEach(org => {
          if (org.children && org.children.length > 0) {
            org.children.forEach((child: any) => {
              childOrgs.push({
                organizationId: child.id,
                role: Role.OWNER,
                organization: {
                  id: child.id,
                  name: child.name,
                  parentId: org.id,
                  parent: {
                    id: org.id,
                    name: org.name
                  }
                }
              });
            });
          }
        });
        
        console.log('Owner - child organizations for selector:', childOrgs);
        this.userOrganizations.set(childOrgs);
        
        // Show selector if there are multiple child orgs
        if (childOrgs.length > 1) {
          this.showOrgSelector.set(true);
          this.selectedDashboardOrgId.set(childOrgs[0].organizationId);
          console.log('Owner - Multiple child orgs, showing selector');
        } else if (childOrgs.length === 1) {
          this.selectedDashboardOrgId.set(childOrgs[0].organizationId);
          this.showOrgSelector.set(false);
          console.log('Owner - Single child org, no selector needed');
        } else {
          this.showOrgSelector.set(false);
          console.log('Owner - No child orgs found');
        }
      },
      error: (err) => {
        console.error('Failed to load organizations for owner dashboard:', err);
        this.toastService.error('Failed to load organizations');
      }
    });
  }
  
  onDashboardOrgChange(orgId: string): void {
    this.selectedDashboardOrgId.set(orgId);
    this.loadTasks();
  }
  
  getCurrentOrgName(): string {
    const orgId = this.selectedDashboardOrgId();
    if (!orgId) return '';
    const org = this.userOrganizations().find(o => o.organizationId === orgId);
    return org?.organization?.name || '';
  }
  
  getOrgDisplayName(orgData: any): string {
    const org = orgData.organization;
    if (!org) return '';
    
    // If org has a parent, show "Parent : Child" format
    if (org.parent && org.parent.name) {
      return `${org.parent.name} : ${org.name}`;
    }
    
    // If no parent, just show the org name
    return org.name;
  }

  loadOrganizations(): void {
    this.organizationsService.getOrganizations().subscribe({
      next: (orgs) => {
        const flattened: any[] = [];
        const orgMap = new Map<string, any>();
        
        // First pass: collect all orgs
        orgs.forEach(org => {
          orgMap.set(org.id, { ...org, isParent: !org.parentId });
        });
        
        // Second pass: build flattened list (parents first, then children)
        orgs.forEach(org => {
          if (!org.parentId) {
            // Parent organization
            flattened.push({ 
              id: org.id, 
              name: org.name, 
              childIds: org.children?.map((c: any) => c.id) || [] 
            });
            
            // Add children
            if (org.children && org.children.length > 0) {
              org.children.forEach((child: any) => {
                flattened.push({ 
                  id: child.id, 
                  name: `  └─ ${child.name}`,
                  childIds: [] 
                });
              });
            }
          }
        });
        
        this.organizations.set(flattened);
      },
      error: (err) => {
        console.error('Failed to load organizations:', err);
        this.toastService.error('Failed to load organizations');
      },
    });
  }

  loadTasks(): void {
    const filter: any = {};
    
    // For Owner/Admin/Viewer with selected dashboard org, filter by that org
    const selectedDashboardOrg = this.selectedDashboardOrgId();
    console.log('Loading tasks - selectedDashboardOrg:', selectedDashboardOrg, 'isOwner:', this.isOwner());
    
    // Apply organization filter for both owners and admins/viewers when an org is selected
    if (selectedDashboardOrg) {
      filter.organizationId = selectedDashboardOrg;
      console.log('Setting organizationId filter:', filter.organizationId);
    }
    
    if (this.selectedPriority() !== 'ALL') {
      filter.priority = this.selectedPriority();
    }
    
    
    if (this.searchTerm()) {
      filter.search = this.searchTerm();
    }

    console.log('Loading tasks with filter:', filter);
    this.tasksService.loadTasks(filter).subscribe({
      next: () => {
        console.log('Tasks loaded successfully, total tasks:', this.tasksService.tasks().length);
      },
      error: (err) => {
        console.error('Failed to load tasks:', err);
        this.toastService.error('Failed to load tasks');
      }
    });
  }

  onSearchChange(): void {
    this.loadTasks();
  }

  onFilterChange(): void {
    this.loadTasks();
  }

  openCreateModal(): void {
    this.editingTask.set(null);
    this.showModal.set(true);
  }

  openEditModal(task: ITask): void {
    this.editingTask.set(task);
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingTask.set(null);
  }

  onTaskSaved(): void {
    this.closeModal();
    this.loadTasks();
  }

  deleteTask(task: ITask): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.tasksService.deleteTask(task.id).subscribe({
        next: () => {
          this.loadTasks();
          this.toastService.success('Task deleted successfully!');
        },
        error: (err) => {
          console.error('Failed to delete task:', err);
          this.toastService.error('Failed to delete task');
        }
      });
    }
  }

  drop(event: CdkDragDrop<ITask[]>, targetStatus: TaskStatus): void {
    if (event.previousContainer === event.container) {
      // Reordering within same list
      const tasks = [...event.container.data];
      moveItemInArray(tasks, event.previousIndex, event.currentIndex);
      this.tasksService.reorderTasks(tasks);
    } else {
      // Moving between lists
      const task = event.previousContainer.data[event.previousIndex];
      this.tasksService.updateTask(task.id, { status: targetStatus }).subscribe({
        next: () => {
          this.loadTasks();
          this.toastService.success('Task status updated successfully!');
        },
        error: (err) => {
          console.error('Failed to update task status:', err);
          this.toastService.error('Failed to update task status');
          this.loadTasks(); // Reload to revert the UI
        }
      });
    }
  }

  logout(): void {
    this.authService.logout();
  }

  getTaskStats() {
    const tasks = this.tasksService.tasks();
    return {
      total: tasks.length,
      todo: this.todoTasks().length,
      inProgress: this.inProgressTasks().length,
      done: this.doneTasks().length,
      completionRate: tasks.length > 0 
        ? Math.round((this.doneTasks().length / tasks.length) * 100) 
        : 0,
    };
  }

  canManageOrganizations(): boolean {
    const role = this.authService.currentUser()?.role;
    return role === Role.OWNER || role === Role.ADMIN;
  }

  canDragTasks(): boolean {
    const role = this.authService.currentUser()?.role;
    // Owners and Admins can drag tasks
    return role === Role.OWNER || role === Role.ADMIN;
  }
}

