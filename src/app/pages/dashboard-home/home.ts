import { Component, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CycleInsights, CyclePhase, NotificationLog, Period } from '../../models';
import { ApiService, PeriodService } from '../../services';
import { CycleCalendarComponent } from '../../shared/components/cycle-calendar/cycle-calendar';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [CommonModule, RouterLink, CycleCalendarComponent],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class DashboardHomeComponent implements OnInit {
  periods = signal<Period[]>([]);
  insights = signal<CycleInsights | null>(null);
  loading = signal(true);
  notifications = signal<NotificationLog[]>([]);

  readonly sortedPeriods = computed(() =>
    [...this.periods()].sort(
      (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
    ),
  );

  readonly phaseMeta = computed(() => {
    const phase = this.insights()?.currentPhase;
    return this.getPhaseDetails(phase ?? null);
  });

  readonly countdownHeadline = computed(() => {
    const days = this.insights()?.daysUntilNextPeriod;
    if (days === null || days === undefined) return 'Log your first period to begin';
    if (days < 0) return `Period may be ${Math.abs(days)} day(s) late`;
    if (days === 0) return 'Your period is expected today';
    if (days === 1) return 'Your period is expected tomorrow';
    return `Your period is expected in ${days} days`;
  });

  readonly personalizedInsight = computed(() => {
    const ins = this.insights();
    if (!ins || ins.totalTracked === 0) {
      return 'Add your most recent period start date to unlock personalized cycle predictions and gentle 4-day reminders.';
    }
    if (ins.isEstimatedDefault) {
      return 'Using a 28-day baseline until at least two cycles are logged. Predictions adapt automatically as you track more cycles.';
    }
    if (ins.currentPhase === 'ovulation') {
      return 'You are near your estimated ovulation window. Energy levels often peak around this part of your cycle.';
    }
    if (ins.currentPhase === 'luteal' && ins.daysUntilNextPeriod !== null && ins.daysUntilNextPeriod <= 5) {
      return 'Your next period is approaching soon. Consider prioritizing rest, hydration, and comfortable routines.';
    }
    return `Your tracked cycles average ${ins.averageCycleLength} days (${ins.regularityLabel.toLowerCase()}).`;
  });

  constructor(
    private readonly periodService: PeriodService,
    private readonly apiService: ApiService,
  ) {}

  ngOnInit(): void {
    this.periodService.periods$.subscribe((p) => this.periods.set(p));
    this.periodService.insights$.subscribe((ins) => this.insights.set(ins));
    this.periodService.loading$.subscribe((l) => this.loading.set(l));
    this.periodService.refreshAll();

    this.apiService.getNotificationHistory().subscribe({
      next: (res) => this.notifications.set((res.data || []).slice(0, 3)),
      error: () => this.notifications.set([]),
    });
  }

  getPhaseDetails(phase: CyclePhase | null): {
    label: string;
    description: string;
    badgeClass: string;
  } {
    switch (phase) {
      case 'menstrual':
        return {
          label: 'Menstrual Phase',
          description: 'Active period days. Rest and gentle care are helpful.',
          badgeClass: 'phase-menstrual',
        };
      case 'follicular':
        return {
          label: 'Follicular Phase',
          description: 'Post-period phase as your body prepares for ovulation.',
          badgeClass: 'phase-follicular',
        };
      case 'ovulation':
        return {
          label: 'Ovulation Phase (Est.)',
          description: 'Estimated fertile window around mid-cycle.',
          badgeClass: 'phase-ovulation',
        };
      case 'luteal':
        return {
          label: 'Luteal Phase',
          description: 'Pre-menstrual phase leading up to your next period.',
          badgeClass: 'phase-luteal',
        };
      default:
        return {
          label: 'No Active Cycle',
          description: 'Log a period to view your current cycle phase.',
          badgeClass: 'phase-follicular',
        };
    }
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
