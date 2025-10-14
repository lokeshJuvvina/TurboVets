import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TasksService } from '../../../../core/services/tasks.service';
import { OrganizationsService } from '../../../../core/services/organizations.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ThemeService } from '../../../../core/services/theme.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ITask, TaskStatus, TaskPriority, CreateTaskDto, UpdateTaskDto, Role, IOrganization, IUser } from '@task-management/data';

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task-modal.component.html',
  styleUrls: ['./task-modal.component.css'],
})
export class TaskModalComponent implements OnInit {
  @Input() task: ITask | null = null;
  @Input() currentOrgId: string | null = null; // Current dashboard org for admin
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  TaskStatus = TaskStatus;
  TaskPriority = TaskPriority;

  title = '';
  description = '';
  status = TaskStatus.TODO;
  priority = TaskPriority.MEDIUM;
  dueDate: string | null = null;
  selectedOrganizationId: string | null = null;
  assigneeId: string | null = null;
  storyPoints: number | null = null;
  epic: string = '';
  labels: string = '';

  // Story points options (Fibonacci sequence)
  storyPointsOptions = [1, 2, 3, 5, 8, 13, 21];

  loading = false;
  error: string | null = null;

  organizations: any[] = [];
  users: IUser[] = [];
  isOwner = false;

  tasksService = inject(TasksService);
  organizationsService = inject(OrganizationsService);
  authService = inject(AuthService);
  themeService = inject(ThemeService);
  toastService = inject(ToastService);

  ngOnInit(): void {
    const user = this.authService.currentUser();
    this.isOwner = user?.role === Role.OWNER;
    
    // Set the correct organization ID first
    if (this.task) {
      this.selectedOrganizationId = this.task.organizationId;
    } else if (!this.isOwner) {
      // For admin/viewer, use the currently selected dashboard org
      this.selectedOrganizationId = this.currentOrgId || user?.organizationId || null;
    } else {
      // For owners, we'll set this when they select an org
      this.selectedOrganizationId = null;
    }

    // Load organizations if owner
    if (this.isOwner) {
      this.loadOrganizations();
    }

    // Load users for assignee dropdown (only after organization is set)
    this.loadUsers();

    if (this.task) {
      this.title = this.task.title;
      this.description = this.task.description;
      this.status = this.task.status;
      this.priority = this.task.priority;
      this.assigneeId = this.task.assigneeId;
      this.storyPoints = this.task.storyPoints;
      this.epic = this.task.epic || '';
      this.labels = this.task.labels || '';
      this.dueDate = this.task.dueDate 
        ? new Date(this.task.dueDate).toISOString().split('T')[0] 
        : null;
    }
  }

  loadOrganizations(): void {
    this.organizationsService.getOrganizations().subscribe({
      next: (orgs) => {
        // Flatten the hierarchy for easier selection
        this.organizations = this.flattenOrganizations(orgs);
      },
      error: (err) => {
        console.error('Failed to load organizations:', err);
      },
    });
  }

  flattenOrganizations(orgs: any[]): any[] {
    const flattened: any[] = [];
    
    // Only process parent organizations (those without parentId)
    orgs.forEach(org => {
      if (!org.parentId) {
        // Add parent organization
        flattened.push({ id: org.id, name: org.name, level: 0 });
        
        // Add children if they exist
        if (org.children && org.children.length > 0) {
          org.children.forEach((child: any) => {
            flattened.push({ id: child.id, name: `  └─ ${child.name}`, level: 1 });
          });
        }
      }
    });
    
    return flattened;
  }

  loadUsers(): void {
    // Load users from the selected organization
    if (this.selectedOrganizationId) {
      console.log('Loading users for organization:', this.selectedOrganizationId);
      this.organizationsService.getOrganizationUsers(this.selectedOrganizationId).subscribe({
        next: (users) => {
          console.log('Loaded users for org', this.selectedOrganizationId, ':', users);
          this.users = users;
        },
        error: (err) => {
          console.error('Failed to load users:', err);
          this.users = [];
        },
      });
    } else {
      console.log('No organization selected, clearing users');
      this.users = [];
    }
  }

  onOrganizationChange(): void {
    this.loadUsers();
    // Reset assignee when organization changes
    this.assigneeId = null;
  }

  onSubmit(): void {
    if (!this.title || !this.description) {
      this.error = 'Please fill in all required fields';
      return;
    }

    this.loading = true;
    this.error = null;

    // Convert storyPoints to number if it's a string
    const storyPointsValue = this.storyPoints ? 
      (typeof this.storyPoints === 'string' ? parseInt(this.storyPoints, 10) : this.storyPoints) : 
      null;

    if (this.task) {
      // Update existing task
      const updateDto: UpdateTaskDto = {
        title: this.title,
        description: this.description,
        status: this.status,
        priority: this.priority,
        assigneeId: this.assigneeId,
        storyPoints: storyPointsValue,
        epic: this.epic || null,
        labels: this.labels || null,
        dueDate: this.dueDate ? new Date(this.dueDate) : null,
      };

      this.tasksService.updateTask(this.task.id, updateDto).subscribe({
        next: () => {
          this.loading = false;
          this.toastService.success('Task updated successfully!');
          this.saved.emit();
        },
        error: (err) => {
          this.loading = false;
          this.error = err.error?.message || 'Failed to update task';
          this.toastService.error('Failed to update task');
        },
      });
    } else {
      // Create new task
      if (this.isOwner && !this.selectedOrganizationId) {
        this.error = 'Please select an organization';
        return;
      }

      const createDto: CreateTaskDto = {
        title: this.title,
        description: this.description,
        status: this.status,
        priority: this.priority,
        assigneeId: this.assigneeId,
        storyPoints: storyPointsValue,
        epic: this.epic || null,
        labels: this.labels || null,
        dueDate: this.dueDate ? new Date(this.dueDate) : null,
        organizationId: this.selectedOrganizationId || undefined,
      };

      console.log('Creating task with DTO:', createDto);
      console.log('Current user role:', this.isOwner ? 'OWNER' : 'NON-OWNER');
      console.log('Selected organization ID:', this.selectedOrganizationId);

      this.tasksService.createTask(createDto).subscribe({
        next: () => {
          this.loading = false;
          this.toastService.success('Task created successfully!');
          this.saved.emit();
        },
        error: (err) => {
          this.loading = false;
          this.error = err.error?.message || 'Failed to create task';
          this.toastService.error('Failed to create task');
        },
      });
    }
  }

  onClose(): void {
    this.close.emit();
  }
}

