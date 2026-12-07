import { Component, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CycleInsights, Period } from '../../models';
import { PeriodService } from '../../services/period.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog';

interface PeriodRow {
  period: Period;
  cycleLength: string;
  duration: string;
}

@Component({
  selector: 'app-periods',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmDialogComponent],
  templateUrl: './task.html',
  styleUrl: './task.scss',
})
export class Task implements OnInit {
  periods = signal<Period[]>([]);
  insights = signal<CycleInsights | null>(null);
  periodForm: FormGroup;

  loading = signal(false);
  submitted = signal(false);
  editingPeriodId = signal<number | null>(null);
  deleteTarget = signal<Period | null>(null);
  deleting = signal(false);

  selectedYear = signal<string>('all');
  currentPage = signal<number>(1);
  readonly pageSize = 10;

  successMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  readonly sortedPeriods = computed(() =>
    [...this.periods()].sort(
      (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
    ),
  );

  readonly availableYears = computed(() => {
    const years = new Set<string>();
    for (const p of this.periods()) {
      years.add(new Date(p.startDate).getFullYear().toString());
    }
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  });

  readonly filteredRows = computed<PeriodRow[]>(() => {
    const sorted = this.sortedPeriods();
    const year = this.selectedYear();

    const rows = sorted.map((period, idx) => {
      const previous = sorted[idx + 1];
      const cycleLength = previous
        ? `${this.periodService.calculateCycleLength(previous.startDate, period.startDate)} days`
        : '—';
      const duration = this.calculateDuration(period.startDate, period.endDate);
      return { period, cycleLength, duration };
    });

    if (year === 'all') return rows;
    return rows.filter(
      (r) => new Date(r.period.startDate).getFullYear().toString() === year,
    );
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredRows().length / this.pageSize)),
  );

  readonly pagedRows = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredRows().slice(start, start + this.pageSize);
  });

  constructor(
    private readonly periodService: PeriodService,
    private readonly fb: FormBuilder,
  ) {
    this.periodForm = this.fb.group({
      startDate: ['', [Validators.required]],
      endDate: [''],
    });
  }

  ngOnInit(): void {
    this.periodService.periods$.subscribe((p) => this.periods.set(p));
    this.periodService.insights$.subscribe((i) => this.insights.set(i));
    this.periodService.refreshAll();
  }

  get f() {
    return this.periodForm.controls;
  }

  onYearChange(year: string): void {
    this.selectedYear.set(year);
    this.currentPage.set(1);
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  startEdit(period: Period): void {
    this.editingPeriodId.set(period.id);
    this.periodForm.patchValue({
      startDate: period.startDate.slice(0, 10),
      endDate: period.endDate ? period.endDate.slice(0, 10) : '',
    });
    this.errorMessage.set(null);
    this.successMessage.set(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit(): void {
    this.editingPeriodId.set(null);
    this.periodForm.reset();
    this.submitted.set(false);
    this.errorMessage.set(null);
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    if (this.periodForm.invalid) return;

    const { startDate, endDate } = this.periodForm.value;
    if (endDate && new Date(endDate) < new Date(startDate)) {
      this.errorMessage.set('End date cannot be earlier than start date.');
      return;
    }

    this.loading.set(true);
    const editId = this.editingPeriodId();

    const request$ = editId
      ? this.periodService.updatePeriod(editId, {
          startDate,
          endDate: endDate || null,
        })
      : this.periodService.createPeriod({
          startDate,
          endDate: endDate || undefined,
        });

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.successMessage.set(
          editId ? 'Period record updated.' : 'Period recorded successfully.',
        );
        this.editingPeriodId.set(null);
        this.periodForm.reset();
        this.submitted.set(false);
        setTimeout(() => this.successMessage.set(null), 3500);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(
          err.error?.message || 'Unable to save period record. Please check the dates.',
        );
      },
    });
  }

  requestDelete(period: Period): void {
    this.deleteTarget.set(period);
  }

  cancelDelete(): void {
    this.deleteTarget.set(null);
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;

    this.deleting.set(true);
    this.periodService.deletePeriod(target.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        if (this.editingPeriodId() === target.id) {
          this.cancelEdit();
        }
        this.successMessage.set('Period record deleted.');
        setTimeout(() => this.successMessage.set(null), 3500);
      },
      error: (err) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.errorMessage.set(
          err.error?.message || 'Failed to delete period record.',
        );
      },
    });
  }

  calculateDuration(startDate: string, endDate?: string | null): string {
    if (!endDate) return 'Not set';
    const duration = this.periodService.calculatePeriodDuration(startDate, endDate);
    return duration ? `${duration} days` : '—';
  }

  formatDate(dateStr?: string | null): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  abs(val: number): number {
    return Math.abs(val);
  }
}
