import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password-page', standalone: true, imports: [FormsModule, RouterLink],
  template: `
    <div class="fp-screen"><div class="fp-logo">Ascendlyx</div><div class="fp-box glass">
      @if (complete) { <div class="fp-header"><div class="fp-icon">✓</div><h1 class="fp-title">Password updated</h1><p class="fp-sub">Your password has been changed. You can now sign in.</p></div><a class="btn-grad d-block text-center" routerLink="/login">Go to sign in</a> }
      @else if (tokenHash) { <div class="fp-header"><h1 class="fp-title">Choose a new password</h1><p class="fp-sub">Enter a new password for your account.</p></div>
        @if (errorMessage) { <div class="alert alert-danger py-2 px-3">{{ errorMessage }}</div> }
        <form (ngSubmit)="submit()"><div class="mb-3"><label class="form-label">New password</label><input type="password" class="form-control" [(ngModel)]="password" name="password" autocomplete="new-password" /></div><div class="mb-4"><label class="form-label">Confirm new password</label><input type="password" class="form-control" [(ngModel)]="confirmPassword" name="confirmPassword" autocomplete="new-password" /></div><button class="btn-grad" type="submit" [disabled]="loading">@if (loading) { <span class="spinner-border spinner-border-sm me-2"></span> } Reset password</button></form>
      } @else { <div class="fp-header"><h1 class="fp-title">Link unavailable</h1><p class="fp-sub">This password recovery link is missing, invalid, or expired. Request a new one to continue.</p></div><a class="btn-grad d-block text-center" routerLink="/forgot-password">Request a new recovery email</a> }
    </div></div>`,
  styles: [':host{display:block}.btn-grad{text-decoration:none}']
})
export class ResetPasswordPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  readonly tokenHash = inject(ActivatedRoute).snapshot.queryParamMap.get('token_hash');
  password = '';
  confirmPassword = '';
  errorMessage = '';
  loading = false;
  complete = false;

  submit(): void {
    this.errorMessage = '';
    if (!this.password || !this.confirmPassword) { this.errorMessage = 'Please fill in all fields.'; return; }
    if (this.password.length < 8) { this.errorMessage = 'Password must be at least 8 characters.'; return; }
    if (this.password !== this.confirmPassword) { this.errorMessage = 'Passwords do not match.'; return; }
    if (!this.tokenHash) return;
    this.loading = true;
    this.auth.resetPassword({ token_hash: this.tokenHash, new_password: this.password }).subscribe({
      next: () => { this.loading = false; this.complete = true; setTimeout(() => this.router.navigate(['/login'], { queryParams: { reset: 'success' } }), 1800); },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.status === 429 ? 'Too many attempts. Please wait before trying again.' : 'This link is invalid or expired. Request a new recovery email and try again.';
      }
    });
  }
}
