import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="position: fixed; top: 1rem; right: 1rem; z-index: 9999; display: flex; flex-direction: column; gap: 0.75rem;">
      @for (toast of toastService.toasts(); track toast.id) {
        <div 
          [style]="getToastStyle(toast.type)"
          style="min-width: 300px; max-width: 500px; padding: 1rem 1.25rem; border-radius: 0.75rem; display: flex; align-items: center; gap: 0.75rem; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); animation: slideInFromTop 0.3s ease-out; border: 1px solid rgba(255, 255, 255, 0.2);"
        >
          <span style="font-size: 1.5rem;">{{ getIcon(toast.type) }}</span>
          <span style="flex: 1; font-weight: 500; font-size: 0.875rem;">{{ toast.message }}</span>
          <button
            (click)="toastService.remove(toast.id)"
            style="background: transparent; border: none; cursor: pointer; padding: 0.25rem; display: flex; align-items: center; justify-content: center; border-radius: 0.375rem; transition: all 0.2s;"
            [style.color]="themeService.isDark() ? '#d1d5db' : '#374151'"
            onmouseover="this.style.backgroundColor='rgba(0,0,0,0.1)'"
            onmouseout="this.style.backgroundColor='transparent'"
          >
            <svg style="width: 1.25rem; height: 1.25rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    @keyframes slideInFromTop {
      from {
        transform: translateY(-100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
  `]
})
export class ToastComponent {
  toastService = inject(ToastService);
  themeService = inject(ThemeService);

  getToastStyle(type: string): string {
    const isDark = this.themeService.isDark();
    
    if (type === 'success') {
      return isDark 
        ? 'background: rgba(34, 197, 94, 0.2); color: #86efac; border-color: rgba(34, 197, 94, 0.3);'
        : 'background: rgba(220, 252, 231, 0.95); color: #166534; border-color: rgba(34, 197, 94, 0.3);';
    } else if (type === 'error') {
      return isDark
        ? 'background: rgba(239, 68, 68, 0.2); color: #fca5a5; border-color: rgba(239, 68, 68, 0.3);'
        : 'background: rgba(254, 242, 242, 0.95); color: #991b1b; border-color: rgba(239, 68, 68, 0.3);';
    } else if (type === 'warning') {
      return isDark
        ? 'background: rgba(245, 158, 11, 0.2); color: #fcd34d; border-color: rgba(245, 158, 11, 0.3);'
        : 'background: rgba(254, 243, 199, 0.95); color: #92400e; border-color: rgba(245, 158, 11, 0.3);';
    } else {
      return isDark
        ? 'background: rgba(59, 130, 246, 0.2); color: #93c5fd; border-color: rgba(59, 130, 246, 0.3);'
        : 'background: rgba(219, 234, 254, 0.95); color: #1e40af; border-color: rgba(59, 130, 246, 0.3);';
    }
  }

  getIcon(type: string): string {
    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️'
    };
    return icons[type as keyof typeof icons] || 'ℹ️';
  }
}


