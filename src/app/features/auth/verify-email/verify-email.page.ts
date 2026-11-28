import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-verify-email-page', standalone: true, imports: [FormsModule, RouterLink],
  template: `
    <div class="signup-screen"><div class="su-logo">Ascendlyx</div><div class="signup-box glass">
      <div class="su-header"><h1 class="su-title">{{ success ? 'Email verified' : 'Verify your email' }}</h1><p class="su-sub">{{ success ? 'Your account is ready.' : message }}</p></div>
      @if (!success && !verified) {
        @if (errorMessage) { <div class="alert alert-danger py-2 px-3">{{ errorMessage }}</div> }
        <form (ngSubmit)="resend()"><div class="mb-3"><label class="form-label">Email address</label><input type="email" class="form-control" [(ngModel)]="email" name="email" autocomplete="email" required /></div><button class="btn-grad" type="submit" [disabled]="loading">@if (loading) { <span class="spinner-border spinner-border-sm me-2"></span> } Resend verification link</button></form>
      }
      @if (success) { <a class="btn-grad d-block text-center" routerLink="/dashboard">Continue to dashboard</a> }
      <p class="su-link mt-3"><a routerLink="/login">Return to sign in</a></p>
    </div></div>`,
  styles: [':host{display:block}.btn-grad{text-decoration:none}']
})
export class VerifyEmailPage {
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  email = '';
  loading = false;
  verified = false;
  success = false;
  message = 'The verification link is invalid or expired. Enter your email to request a new one.';
  errorMessage = '';

  constructor() {
    const tokenHash = this.route.snapshot.queryParamMap.get('token_hash');
    if (!tokenHash) { this.verified = false; return; }
    this.verified = true;
    this.auth.verifySignup(tokenHash).subscribe({
      next: () => { this.success = true; this.router.navigate(['/dashboard']); },
      error: () => { this.verified = false; }
    });
  }

  resend(): void {
    if (!this.email) { this.errorMessage = 'Please enter your email address.'; return; }
    this.loading = true; this.errorMessage = '';
    this.auth.resendSignupVerification(this.email).subscribe({
      next: () => { this.loading = false; this.message = 'If your account needs verification, a new link has been sent.'; },
      error: (err: HttpErrorResponse) => { this.loading = false; this.errorMessage = err.status === 429 ? 'Too many attempts. Please wait before trying again.' : 'Could not resend the link. Please try again.'; }
    });
  }
}
