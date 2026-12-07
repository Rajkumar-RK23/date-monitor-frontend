import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services';
import { CycleLoaderComponent } from '../../shared/components/cycle-loader/cycle-loader';

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CycleLoaderComponent],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  forgotForm: FormGroup;
  resetForm: FormGroup;

  mode = signal<'login' | 'forgot' | 'reset'>('login');
  loading = signal(false);
  submitted = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  showPassword = signal(false);

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });

    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });

    this.resetForm = this.fb.group({
      token: ['', [Validators.required]],
      newPassword: [
        '',
        [Validators.required, Validators.pattern(STRONG_PASSWORD_REGEX)],
      ],
    });
  }

  ngOnInit(): void {
    const resetToken = this.route.snapshot.queryParamMap.get('resetToken');
    if (resetToken) {
      this.mode.set('reset');
      this.resetForm.patchValue({ token: resetToken });
    }
  }

  get f() {
    return this.loginForm.controls;
  }

  switchMode(next: 'login' | 'forgot' | 'reset'): void {
    this.mode.set(next);
    this.submitted.set(false);
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }

  togglePasswordVisibility(): void {
    this.showPassword.set(!this.showPassword());
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.errorMessage.set(null);

    if (this.loginForm.invalid) return;

    this.loading.set(true);
    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard/home']);
      },
      error: (error) => {
        this.loading.set(false);
        this.errorMessage.set(
          error.error?.message || 'Invalid email or password. Please try again.',
        );
      },
    });
  }

  onForgotSubmit(): void {
    this.submitted.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    if (this.forgotForm.invalid) return;

    this.loading.set(true);
    this.authService.forgotPassword(this.forgotForm.value.email).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.successMessage.set(
          res.message || 'Check your email for password reset instructions.',
        );
      },
      error: (error) => {
        this.loading.set(false);
        this.errorMessage.set(
          error.error?.message || 'Unable to process request right now.',
        );
      },
    });
  }

  onResetSubmit(): void {
    this.submitted.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    if (this.resetForm.invalid) return;

    this.loading.set(true);
    const { token, newPassword } = this.resetForm.value;
    this.authService.resetPassword(token, newPassword).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.successMessage.set(res.message || 'Password reset successfully.');
        setTimeout(() => this.switchMode('login'), 1500);
      },
      error: (error) => {
        this.loading.set(false);
        this.errorMessage.set(
          error.error?.message || 'Invalid or expired reset token.',
        );
      },
    });
  }
}
