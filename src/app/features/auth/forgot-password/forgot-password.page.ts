import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password-page', standalone: true, imports: [FormsModule, RouterLink],
  templateUrl: './forgot-password.page.html', styleUrls: ['./forgot-password.page.scss']
})
export class ForgotPasswordPage {
  private authService = inject(AuthService);
  email = '';
  sent = false;
  errorMessage = '';
  isLoading = false;

  requestRecovery(): void {
    this.errorMessage = '';
    if (!this.email) { this.errorMessage = 'Please enter your email address.'; return; }
    this.isLoading = true;
    this.authService.forgotPassword(this.email).subscribe({
      next: () => { this.isLoading = false; this.sent = true; },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        this.errorMessage = err.status === 429 ? 'Too many attempts. Please wait before trying again.' : 'Something went wrong. Please try again.';
      }
    });
  }
}
