import { Component, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CycleInsights, Period } from '../../models';
import { PeriodService } from '../../services';
import { CycleCalendarComponent } from '../../shared/components/cycle-calendar/cycle-calendar';

interface PhaseSegment {
  key: 'menstrual' | 'follicular' | 'ovulation' | 'luteal';
  label: string;
  daysLabel: string;
  description: string;
  widthPercent: number;
}

@Component({
  selector: 'app-ovulation',
  standalone: true,
  imports: [CommonModule, RouterLink, CycleCalendarComponent],
  templateUrl: './ovulation.html',
  styleUrl: './ovulation.scss',
})
export class OvulationComponent implements OnInit {
  periods = signal<Period[]>([]);
  insights = signal<CycleInsights | null>(null);

  readonly phaseSegments = computed<PhaseSegment[]>(() => {
    const ins = this.insights();
    const cycleLen = ins?.averageCycleLength || 28;
    const periodLen = Math.min(ins?.averagePeriodDuration || 5, cycleLen - 10);
    const ovulationDay = Math.max(periodLen + 3, cycleLen - 14);
    const ovulationStart = Math.max(periodLen + 1, ovulationDay - 1);
    const ovulationEnd = Math.min(cycleLen - 2, ovulationDay + 1);

    const follicularDays = Math.max(1, ovulationStart - periodLen - 1);
    const ovulationDays = ovulationEnd - ovulationStart + 1;
    const lutealDays = Math.max(1, cycleLen - ovulationEnd);

    return [
      {
        key: 'menstrual',
        label: 'Menstrual',
        daysLabel: `Days 1–${periodLen}`,
        description: 'Period flow days',
        widthPercent: Math.round((periodLen / cycleLen) * 100),
      },
      {
        key: 'follicular',
        label: 'Follicular',
        daysLabel: `Days ${periodLen + 1}–${ovulationStart - 1}`,
        description: 'Pre-ovulation renewal',
        widthPercent: Math.round((follicularDays / cycleLen) * 100),
      },
      {
        key: 'ovulation',
        label: 'Ovulation (Est.)',
        daysLabel: `Days ${ovulationStart}–${ovulationEnd}`,
        description: 'Peak fertile window',
        widthPercent: Math.round((ovulationDays / cycleLen) * 100),
      },
      {
        key: 'luteal',
        label: 'Luteal',
        daysLabel: `Days ${ovulationEnd + 1}–${cycleLen}`,
        description: 'Pre-period phase',
        widthPercent: Math.max(
          10,
          100 -
            Math.round((periodLen / cycleLen) * 100) -
            Math.round((follicularDays / cycleLen) * 100) -
            Math.round((ovulationDays / cycleLen) * 100),
        ),
      },
    ];
  });

  readonly cycleProgressPercent = computed(() => {
    const ins = this.insights();
    if (!ins?.currentCycleDay || !ins.averageCycleLength) return 0;
    return Math.min(100, Math.round((ins.currentCycleDay / ins.averageCycleLength) * 100));
  });

  constructor(private readonly periodService: PeriodService) {}

  ngOnInit(): void {
    this.periodService.periods$.subscribe((p) => this.periods.set(p));
    this.periodService.insights$.subscribe((ins) => this.insights.set(ins));
    this.periodService.refreshAll();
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
