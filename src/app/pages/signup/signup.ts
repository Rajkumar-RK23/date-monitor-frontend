import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services';
import { CycleLoaderComponent } from '../../shared/components/cycle-loader/cycle-loader';

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CycleLoaderComponent],
  templateUrl: './signup.html',
  styleUrl: './signup.scss',
})
export class SignupComponent {
  signupForm: FormGroup;
  loading = signal(false);
  submitted = signal(false);
  errorMessage = signal<string | null>(null);
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  passwordStrength = signal(0);

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {
    this.signupForm = this.fb.group(
      {
        name: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        startDate: [''],
        password: [
          '',
          [Validators.required, Validators.pattern(STRONG_PASSWORD_REGEX)],
        ],
        confirmPassword: ['', [Validators.required]],
        husbandEmail: ['', [Validators.email]],
        partnerNotificationsEnabled: [false],
      },
      { validators: this.passwordMatchValidator },
    );
  }

  passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  get f() {
    return this.signupForm.controls;
  }

  get passwordValue(): string {
    return this.signupForm.get('password')?.value || '';
  }

  get hasMinLength(): boolean {
    return this.passwordValue.length >= 8;
  }

  get hasUpper(): boolean {
    return /[A-Z]/.test(this.passwordValue);
  }

  get hasLower(): boolean {
    return /[a-z]/.test(this.passwordValue);
  }

  get hasNumber(): boolean {
    return /\d/.test(this.passwordValue);
  }

  get hasSpecial(): boolean {
    return /[^A-Za-z0-9]/.test(this.passwordValue);
  }

  updateStrength(): void {
    const val: string = this.signupForm.get('password')?.value || '';
    let score = 0;
    if (val.length >= 6) score += 25;
    if (val.length >= 10) score += 25;
    if (/[A-Z]/.test(val)) score += 15;
    if (/[a-z]/.test(val)) score += 15;
    if (/[0-9]/.test(val)) score += 10;
    if (/[^A-Za-z0-9]/.test(val)) score += 10;
    this.passwordStrength.set(Math.min(100, score));
  }

  togglePasswordVisibility(): void {
    this.showPassword.set(!this.showPassword());
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.set(!this.showConfirmPassword());
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.errorMessage.set(null);

    if (this.signupForm.invalid) return;

    this.loading.set(true);
    const {
      confirmPassword,
      husbandEmail,
      startDate,
      partnerNotificationsEnabled,
      ...rest
    } = this.signupForm.value;

    const payload = {
      ...rest,
      husbandEmail: husbandEmail?.trim() || undefined,
      startDate: startDate || undefined,
      partnerNotificationsEnabled: Boolean(
        partnerNotificationsEnabled && husbandEmail?.trim(),
      ),
    };

    this.authService.signup(payload).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard/home']);
      },
      error: (error) => {
        this.loading.set(false);
        this.errorMessage.set(
          error.error?.message || 'Signup failed. Please try again.',
        );
      },
    });
  }
}
