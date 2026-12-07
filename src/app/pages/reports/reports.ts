import { Component, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CycleInsights, Period } from '../../models';
import { PeriodService } from '../../services/period.service';

interface HistoryRow {
  cycleNumber: number;
  period: Period;
  durationDays: number | null;
  cycleLengthDays: number | null;
  predictedNextDate: string;
}

interface TrendPoint {
  label: string;
  value: number;
  x: number;
  y: number;
  height: number;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.html',
  styleUrl: './reports.scss',
})
export class ReportsComponent implements OnInit {
  periods = signal<Period[]>([]);
  insights = signal<CycleInsights | null>(null);

  selectedYear = signal<string>('all');
  sortOrder = signal<'newest' | 'oldest'>('newest');
  currentPage = signal<number>(1);
  readonly pageSize = 8;

  readonly availableYears = computed(() => {
    const years = new Set<string>();
    for (const p of this.periods()) {
      years.add(new Date(p.startDate).getFullYear().toString());
    }
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  });

  readonly allRows = computed<HistoryRow[]>(() => {
    const asc = [...this.periods()].sort(
      (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
    );

    const rows: HistoryRow[] = asc.map((period, idx) => {
      const nextPeriod = asc[idx + 1];
      const cycleLengthDays = nextPeriod
        ? this.periodService.calculateCycleLength(period.startDate, nextPeriod.startDate)
        : null;
      const durationDays = this.periodService.calculatePeriodDuration(
        period.startDate,
        period.endDate,
      );

      return {
        cycleNumber: idx + 1,
        period,
        durationDays,
        cycleLengthDays,
        predictedNextDate: period.nextPeriodDate,
      };
    });

    const filtered =
      this.selectedYear() === 'all'
        ? rows
        : rows.filter(
            (r) => new Date(r.period.startDate).getFullYear().toString() === this.selectedYear(),
          );

    return this.sortOrder() === 'newest' ? [...filtered].reverse() : filtered;
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.allRows().length / this.pageSize)),
  );

  readonly pagedRows = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.allRows().slice(start, start + this.pageSize);
  });

  readonly cycleTrendBars = computed<TrendPoint[]>(() => {
    const withCycles = [...this.allRows()]
      .reverse()
      .filter((r) => r.cycleLengthDays !== null)
      .slice(-8);
    if (withCycles.length === 0) return [];
    const max = Math.max(...withCycles.map((r) => r.cycleLengthDays || 28), 35);
    const chartH = 140;
    const width = 42;
    const gap = 22;

    return withCycles.map((r, i) => {
      const val = r.cycleLengthDays || 28;
      const h = Math.max(12, Math.round((val / max) * chartH));
      return {
        label: new Date(r.period.startDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        value: val,
        x: 24 + i * (width + gap),
        y: chartH - h + 16,
        height: h,
      };
    });
  });

  readonly durationTrendBars = computed<TrendPoint[]>(() => {
    const withDur = [...this.allRows()]
      .reverse()
      .filter((r) => r.durationDays !== null)
      .slice(-8);
    if (withDur.length === 0) return [];
    const max = Math.max(...withDur.map((r) => r.durationDays || 5), 8);
    const chartH = 140;
    const width = 42;
    const gap = 22;

    return withDur.map((r, i) => {
      const val = r.durationDays || 5;
      const h = Math.max(12, Math.round((val / max) * chartH));
      return {
        label: new Date(r.period.startDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        value: val,
        x: 24 + i * (width + gap),
        y: chartH - h + 16,
        height: h,
      };
    });
  });

  constructor(private readonly periodService: PeriodService) {}

  ngOnInit(): void {
    this.periodService.periods$.subscribe((p) => this.periods.set(p));
    this.periodService.insights$.subscribe((ins) => this.insights.set(ins));
    this.periodService.refreshAll();
  }

  onFilterChange(): void {
    this.currentPage.set(1);
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  exportCsv(): void {
    const headers = [
      'Cycle #',
      'Start Date',
      'End Date',
      'Duration (days)',
      'Cycle Length (days)',
      'Next Expected Period',
      'Notification Status',
    ];
    const lines = this.allRows().map((r) =>
      [
        r.cycleNumber,
        r.period.startDate.slice(0, 10),
        r.period.endDate ? r.period.endDate.slice(0, 10) : '',
        r.durationDays ?? '',
        r.cycleLengthDays ?? '',
        r.predictedNextDate.slice(0, 10),
        r.period.isNotified ? 'Notified' : 'Pending',
      ].join(','),
    );
    const csv = [headers.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'date-monitor-cycle-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  printPdf(): void {
    window.print();
  }

  formatDate(dateStr?: string | null): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
}
