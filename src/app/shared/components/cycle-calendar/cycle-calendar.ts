import { Component, computed, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CycleInsights, Period } from '../../../models';

interface CalendarDay {
  dateIso: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isActualPeriod: boolean;
  isPredictedPeriod: boolean;
  isFertile: boolean;
  isOvulation: boolean;
}

@Component({
  selector: 'app-cycle-calendar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="calendar-wrapper">
      <div class="calendar-header">
        <button type="button" class="nav-btn" (click)="changeMonth(-1)" aria-label="Previous month">
          ‹
        </button>
        <h3 class="month-title">{{ monthTitle() }}</h3>
        <button type="button" class="nav-btn" (click)="changeMonth(1)" aria-label="Next month">
          ›
        </button>
      </div>

      <div class="weekday-row">
        @for (day of weekdays; track day) {
          <span>{{ day }}</span>
        }
      </div>

      <div class="days-grid">
        @for (day of calendarDays(); track day.dateIso) {
          <div
            class="day-cell"
            [class.outside]="!day.inCurrentMonth"
            [class.today]="day.isToday"
            [class.actual-period]="day.isActualPeriod"
            [class.predicted-period]="!day.isActualPeriod && day.isPredictedPeriod"
            [class.fertile]="!day.isActualPeriod && !day.isPredictedPeriod && day.isFertile"
            [class.ovulation]="day.isOvulation"
            [title]="getDayTooltip(day)"
          >
            <span>{{ day.dayNumber }}</span>
            @if (day.isOvulation) {
              <span class="dot ovulation-dot"></span>
            }
          </div>
        }
      </div>

      @if (showLegend) {
        <div class="calendar-legend">
          <div class="legend-item">
            <span class="swatch actual"></span>
            <span>Actual Period</span>
          </div>
          <div class="legend-item">
            <span class="swatch predicted"></span>
            <span>Predicted Period</span>
          </div>
          <div class="legend-item">
            <span class="swatch fertile"></span>
            <span>Fertile Window (Est.)</span>
          </div>
          <div class="legend-item">
            <span class="swatch ovulation"></span>
            <span>Ovulation Day (Est.)</span>
          </div>
          <div class="legend-item">
            <span class="swatch today"></span>
            <span>Today</span>
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .calendar-wrapper {
        width: 100%;
      }

      .calendar-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 14px;
      }

      .month-title {
        font-size: 1.05rem;
        font-weight: 700;
        color: var(--text-plum);
      }

      .nav-btn {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 1px solid var(--border-soft);
        background: var(--bg-mist);
        color: var(--text-plum);
        font-size: 1.2rem;
        line-height: 1;
        cursor: pointer;
        transition: background 0.2s ease, transform 0.15s ease;

        &:hover {
          background: var(--bg-soft-lavender);
          transform: scale(1.05);
        }
      }

      .weekday-row,
      .days-grid {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 6px;
      }

      .weekday-row {
        margin-bottom: 8px;
        text-align: center;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text-subtle);
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }

      .day-cell {
        position: relative;
        aspect-ratio: 1;
        min-height: 36px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.85rem;
        font-weight: 500;
        color: var(--text-plum);
        background: #faf7fb;
        transition: transform 0.16s ease, box-shadow 0.16s ease;

        &:hover {
          transform: scale(1.05);
        }

        &.outside {
          opacity: 0.35;
        }

        &.actual-period {
          background: var(--phase-menstrual);
          color: #ffffff;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(217, 107, 126, 0.28);
        }

        &.predicted-period {
          background: var(--phase-menstrual-bg);
          color: #a93247;
          border: 1.5px dashed var(--accent-rose);
          font-weight: 600;
        }

        &.fertile {
          background: var(--phase-ovulation-bg);
          color: #b45334;
          font-weight: 600;
        }

        &.ovulation {
          background: var(--phase-ovulation);
          color: #ffffff;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(232, 138, 104, 0.35);
        }

        &.today {
          outline: 2px solid var(--accent-plum);
          outline-offset: -2px;
          font-weight: 700;
        }
      }

      .ovulation-dot {
        position: absolute;
        bottom: 4px;
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: #ffffff;
      }

      .calendar-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 12px 18px;
        margin-top: 16px;
        padding-top: 14px;
        border-top: 1px solid var(--border-soft);
        font-size: 0.78rem;
        color: var(--text-muted);
      }

      .legend-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .swatch {
        width: 12px;
        height: 12px;
        border-radius: 4px;
        display: inline-block;

        &.actual {
          background: var(--phase-menstrual);
        }
        &.predicted {
          background: var(--phase-menstrual-bg);
          border: 1px dashed var(--accent-rose);
        }
        &.fertile {
          background: var(--phase-ovulation-bg);
          border: 1px solid rgba(232, 138, 104, 0.4);
        }
        &.ovulation {
          background: var(--phase-ovulation);
        }
        &.today {
          background: transparent;
          border: 2px solid var(--accent-plum);
        }
      }
    `,
  ],
})
export class CycleCalendarComponent {
  private readonly _periods = signal<Period[]>([]);
  private readonly _insights = signal<CycleInsights | null>(null);

  @Input() set periods(value: Period[]) {
    this._periods.set(value || []);
  }
  @Input() set insights(value: CycleInsights | null) {
    this._insights.set(value);
  }
  @Input() showLegend = true;

  readonly weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  private readonly viewDate = signal<Date>(new Date());

  readonly monthTitle = computed(() =>
    this.viewDate().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  );

  readonly calendarDays = computed<CalendarDay[]>(() => {
    const current = this.viewDate();
    const year = current.getFullYear();
    const month = current.getMonth();

    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    const todayIso = this.toIso(new Date());
    const periods = this._periods();
    const insights = this._insights();

    const actualSet = new Set<string>();
    const predictedSet = new Set<string>();
    const fertileSet = new Set<string>();
    const ovulationIso = insights?.estimatedOvulationDate || null;

    const avgDuration = insights?.averagePeriodDuration || 5;

    for (const period of periods) {
      const start = this.parseIso(period.startDate);
      const end = period.endDate
        ? this.parseIso(period.endDate)
        : this.addDays(start, avgDuration - 1);
      for (let d = new Date(start); d <= end; d = this.addDays(d, 1)) {
        actualSet.add(this.toIso(d));
      }
    }

    if (insights?.nextExpectedPeriod) {
      const predStart = this.parseIso(insights.nextExpectedPeriod);
      for (let i = 0; i < avgDuration; i++) {
        predictedSet.add(this.toIso(this.addDays(predStart, i)));
      }
    }

    if (insights?.fertileWindowStart && insights?.fertileWindowEnd) {
      const fStart = this.parseIso(insights.fertileWindowStart);
      const fEnd = this.parseIso(insights.fertileWindowEnd);
      for (let d = new Date(fStart); d <= fEnd; d = this.addDays(d, 1)) {
        fertileSet.add(this.toIso(d));
      }
    }

    const days: CalendarDay[] = [];
    for (let i = 0; i < 42; i++) {
      const cellDate = this.addDays(gridStart, i);
      const iso = this.toIso(cellDate);
      days.push({
        dateIso: iso,
        dayNumber: cellDate.getDate(),
        inCurrentMonth: cellDate.getMonth() === month,
        isToday: iso === todayIso,
        isActualPeriod: actualSet.has(iso),
        isPredictedPeriod: predictedSet.has(iso),
        isFertile: fertileSet.has(iso),
        isOvulation: ovulationIso === iso,
      });
    }

    return days;
  });

  changeMonth(delta: number): void {
    const cur = this.viewDate();
    this.viewDate.set(new Date(cur.getFullYear(), cur.getMonth() + delta, 1));
  }

  getDayTooltip(day: CalendarDay): string {
    if (day.isActualPeriod) return 'Recorded Period Day';
    if (day.isOvulation) return 'Estimated Ovulation Day';
    if (day.isPredictedPeriod) return 'Predicted Period Day';
    if (day.isFertile) return 'Estimated Fertile Window';
    if (day.isToday) return 'Today';
    return day.dateIso;
  }

  private parseIso(dateStr: string): Date {
    const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  private addDays(date: Date, days: number): Date {
    const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    copy.setDate(copy.getDate() + days);
    return copy;
  }

  private toIso(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
