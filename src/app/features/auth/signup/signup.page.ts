import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-signup-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss']
})
export class SignupPage {
  private authService = inject(AuthService);
  step: 'form' | 'email' = 'form';

  // Step 1 fields
  firstName = '';
  lastName = '';
  email = '';
  password = '';
  confirmPassword = '';

  errorMessage = '';
  successMessage = '';
  isLoading = false;

  onSubmitForm(): void {
    this.errorMessage = '';

    if (!this.firstName || !this.lastName || !this.email || !this.password || !this.confirmPassword) {
      this.errorMessage = 'Please fill in all fields.';
      return;
    }

    if (this.password.length < 8) {
      this.errorMessage = 'Password must be at least 8 characters.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.isLoading = true;

    this.authService.signup({
      email: this.email,
      password: this.password,
      first_name: this.firstName,
      last_name: this.lastName
    }).subscribe({
      next: res => {
        this.isLoading = false;
        this.successMessage = res.message || 'We sent a verification link to your email.';
        this.step = 'email';
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        this.errorMessage =
          err.error?.detail || err.error?.message || 'Signup failed. Please try again.';
      }
    });
  }

  resendVerification(): void {
    this.errorMessage = '';
    this.isLoading = true;
    this.authService.resendSignupVerification(this.email).subscribe({
      next: res => {
        this.isLoading = false;
        this.successMessage = res.message || 'A new verification link has been sent.';
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        if (err.status === 429) {
          this.errorMessage = 'Too many attempts. Please wait before trying again.';
        } else {
          this.errorMessage =
            err.error?.detail || err.error?.message || 'Could not resend the verification link. Please try again.';
        }
      }
    });
  }

  goBackToForm(): void {
    this.step = 'form';
    this.errorMessage = '';
    this.successMessage = '';
    this.isLoading = false;
  }

  signupWithGoogle(): void {
    this.errorMessage = 'Google sign-up coming soon.';
  }
}
