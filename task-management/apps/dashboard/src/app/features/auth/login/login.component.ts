import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  email = '';
  password = '';
  loading = signal(false);
  error = signal<string | null>(null);
  showRestrictedDialog = signal(false);
  restrictedMessage = signal('');

  constructor(
    private authService: AuthService,
    public themeService: ThemeService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (!this.email || !this.password) {
      this.error.set('Please fill in all fields');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        const errorMessage = err.error?.message || 'Login failed. Please try again.';
        
        // Check if it's an access restriction error
        if (errorMessage.includes('restricted') || errorMessage.includes('administrator')) {
          this.restrictedMessage.set(errorMessage);
          this.showRestrictedDialog.set(true);
        } else {
          this.error.set(errorMessage);
        }
      },
    });
  }

  closeRestrictedDialog() {
    this.showRestrictedDialog.set(false);
    this.restrictedMessage.set('');
  }
}

