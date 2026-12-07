import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NotificationLog } from '../../models';
import { ApiService, AuthService } from '../../services';

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class SettingsComponent implements OnInit {
  profileForm: FormGroup;
  changeForm: FormGroup;

  profileLoading = signal(false);
  profileSuccess = signal<string | null>(null);
  profileError = signal<string | null>(null);

  passwordLoading = signal(false);
  passwordSubmitted = signal(false);
  passwordError = signal<string | null>(null);
  passwordSuccess = signal<string | null>(null);
  showCurrent = signal(false);
  showNew = signal(false);
  showConfirm = signal(false);
  passwordStrength = signal(0);

  notificationHistory = signal<NotificationLog[]>([]);

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly apiService: ApiService,
  ) {
    this.profileForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      husbandEmail: ['', [Validators.email]],
      partnerNotificationsEnabled: [false],
    });

    this.changeForm = this.fb.group(
      {
        currentPassword: ['', [Validators.required]],
        newPassword: [
          '',
          [Validators.required, Validators.pattern(STRONG_PASSWORD_REGEX)],
        ],
        confirmNewPassword: ['', [Validators.required]],
      },
      { validators: this.passwordMatch },
    );
  }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe((u) => {
      if (u) {
        this.profileForm.patchValue({
          name: u.name || '',
          email: u.email,
          husbandEmail: u.husbandEmail || '',
          partnerNotificationsEnabled: Boolean(u.partnerNotificationsEnabled),
        });
      }
    });

    this.apiService.getNotificationHistory().subscribe({
      next: (res) => this.notificationHistory.set(res.data || []),
      error: () => this.notificationHistory.set([]),
    });
  }

  passwordMatch(group: FormGroup) {
    const newP = group.get('newPassword')?.value;
    const confirm = group.get('confirmNewPassword')?.value;
    return newP === confirm ? null : { mismatch: true };
  }

  get pf() {
    return this.profileForm.controls;
  }

  get f() {
    return this.changeForm.controls;
  }

  updateStrength(): void {
    const val: string = this.changeForm.get('newPassword')?.value || '';
    let score = 0;
    if (val.length >= 6) score += 25;
    if (val.length >= 10) score += 25;
    if (/[A-Z]/.test(val)) score += 15;
    if (/[a-z]/.test(val)) score += 15;
    if (/[0-9]/.test(val)) score += 10;
    if (/[^A-Za-z0-9]/.test(val)) score += 10;
    this.passwordStrength.set(Math.min(100, score));
  }

  onSaveProfile(): void {
    this.profileSuccess.set(null);
    this.profileError.set(null);

    if (this.profileForm.invalid) return;

    const { name, email, husbandEmail, partnerNotificationsEnabled } =
      this.profileForm.value;
    if (partnerNotificationsEnabled && !husbandEmail?.trim()) {
      this.profileError.set(
        'Please enter a partner email before enabling partner notifications.',
      );
      return;
    }

    this.profileLoading.set(true);
    this.authService
      .updateProfile({
        name: name.trim(),
        email: email.trim(),
        husbandEmail: husbandEmail?.trim() || null,
        partnerNotificationsEnabled: Boolean(
          partnerNotificationsEnabled && husbandEmail?.trim(),
        ),
      })
      .subscribe({
        next: () => {
          this.profileLoading.set(false);
          this.profileSuccess.set('Profile and notification preferences saved.');
          setTimeout(() => this.profileSuccess.set(null), 3500);
        },
        error: (err) => {
          this.profileLoading.set(false);
          this.profileError.set(
            err.error?.message || 'Failed to update profile.',
          );
        },
      });
  }

  onChangePassword(): void {
    this.passwordSubmitted.set(true);
    this.passwordError.set(null);
    this.passwordSuccess.set(null);

    if (this.changeForm.invalid) return;

    this.passwordLoading.set(true);
    const { confirmNewPassword, ...payload } = this.changeForm.value;

    this.authService.changePassword(payload).subscribe({
      next: () => {
        this.passwordLoading.set(false);
        this.passwordSuccess.set('Password updated successfully.');
        this.changeForm.reset();
        this.passwordSubmitted.set(false);
        this.passwordStrength.set(0);
        setTimeout(() => this.passwordSuccess.set(null), 3500);
      },
      error: (err) => {
        this.passwordLoading.set(false);
        this.passwordError.set(
          err.error?.message || 'Failed to update password.',
        );
      },
    });
  }

  formatDateTime(dateStr?: string | null): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }
}
