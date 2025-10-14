import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ITask, TaskPriority, TaskStatus } from '@task-management/data';
import { AuthService } from '../../../../core/services/auth.service';
import { ThemeService } from '../../../../core/services/theme.service';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.css'],
})
export class TaskCardComponent {
  @Input() task!: ITask;
  @Output() edit = new EventEmitter<void>();
  @Output() delete = new EventEmitter<void>();

  authService = inject(AuthService);
  themeService = inject(ThemeService);

  getPriorityColor(priority: TaskPriority): string {
    if (this.themeService.isDark()) {
      const colors = {
        [TaskPriority.LOW]: 'background: #064e3b; color: #6ee7b7;',
        [TaskPriority.MEDIUM]: 'background: #92400e; color: #fbbf24;',
        [TaskPriority.HIGH]: 'background: #7f1d1d; color: #fca5a5;',
        [TaskPriority.CRITICAL]: 'background: #450a0a; color: #fecaca;',
      };
      return colors[priority];
    } else {
      const colors = {
        [TaskPriority.LOW]: 'background: #dcfce7; color: #166534;',
        [TaskPriority.MEDIUM]: 'background: #fef3c7; color: #92400e;',
        [TaskPriority.HIGH]: 'background: #fee2e2; color: #991b1b;',
        [TaskPriority.CRITICAL]: 'background: #fef2f2; color: #dc2626;',
      };
      return colors[priority];
    }
  }

  getPriorityDisplay(priority: TaskPriority): string {
    const displays = {
      [TaskPriority.LOW]: 'Low ',
      [TaskPriority.MEDIUM]: 'Medium ',
      [TaskPriority.HIGH]: 'High ',
      [TaskPriority.CRITICAL]: 'Critical ',
    };
    return displays[priority];
  }

  getStatusColor(status: TaskStatus): string {
    if (this.themeService.isDark()) {
      const colors = {
        [TaskStatus.TODO]: 'background: #374151; color: #d1d5db;',
        [TaskStatus.IN_PROGRESS]: 'background: #1e3a8a; color: #93c5fd;',
        [TaskStatus.DONE]: 'background: #064e3b; color: #6ee7b7;',
        [TaskStatus.IN_REVIEW]: 'background: #92400e; color: #fbbf24;', // Fallback for existing tasks
        [TaskStatus.TESTING]: 'background: #7c2d12; color: #fdba74;', // Fallback for existing tasks
      };
      return colors[status] || 'background: #374151; color: #d1d5db;';
    } else {
      const colors = {
        [TaskStatus.TODO]: 'background: #f3f4f6; color: #374151;',
        [TaskStatus.IN_PROGRESS]: 'background: #dbeafe; color: #1e40af;',
        [TaskStatus.DONE]: 'background: #dcfce7; color: #166534;',
        [TaskStatus.IN_REVIEW]: 'background: #fef3c7; color: #92400e;', // Fallback for existing tasks
        [TaskStatus.TESTING]: 'background: #fed7aa; color: #c2410c;', // Fallback for existing tasks
      };
      return colors[status] || 'background: #f3f4f6; color: #374151;';
    }
  }

  getStatusDisplay(status: TaskStatus): string {
    const displays = {
      [TaskStatus.TODO]: 'To Do',
      [TaskStatus.IN_PROGRESS]: 'In Progress',
      [TaskStatus.DONE]: 'Done',
      [TaskStatus.IN_REVIEW]: 'In Review', // Fallback for existing tasks
      [TaskStatus.TESTING]: 'Testing', // Fallback for existing tasks
    };
    return displays[status] || 'To Do';
  }

  getLabelsArray(labels: string | null): string[] {
    if (!labels) return [];
    return labels.split(',').map(label => label.trim()).filter(label => label.length > 0);
  }

  formatDate(date: Date | string | null): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString();
  }

  onEdit(event: Event): void {
    event.stopPropagation();
    this.edit.emit();
  }

  onDelete(event: Event): void {
    event.stopPropagation();
    this.delete.emit();
  }

  canEdit(): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;
    
    // Owners and Admins can edit any task in their organization
    if (user.role === 'OWNER' || user.role === 'ADMIN') {
      return true;
    }
    
    // Viewers can only edit their own tasks
    if (user.role === 'VIEWER') {
      return this.task.ownerId === user.id;
    }
    
    return false;
  }

  canDelete(): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;
    
    // Only Owners and Admins can delete tasks
    return user.role === 'OWNER' || user.role === 'ADMIN';
  }
}

