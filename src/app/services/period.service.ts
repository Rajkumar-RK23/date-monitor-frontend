import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, filter } from 'rxjs';
import { tap } from 'rxjs/operators';
import {
  Period,
  CreatePeriodRequest,
  UpdatePeriodRequest,
  CycleInsights,
  ApiResponse,
} from '../models';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class PeriodService {
  private readonly periodsSubject = new BehaviorSubject<Period[]>([]);
  public readonly periods$ = this.periodsSubject.asObservable();

  private readonly insightsSubject = new BehaviorSubject<CycleInsights | null>(null);
  public readonly insights$ = this.insightsSubject.asObservable();

  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  public readonly loading$ = this.loadingSubject.asObservable();

  constructor(
    private readonly apiService: ApiService,
    private readonly authService: AuthService,
  ) {
    if (this.authService.hasToken()) {
      this.refreshAll();
    }
    this.authService.currentUser$
      .pipe(filter((u) => !!u))
      .subscribe(() => this.refreshAll());
  }

  refreshAll(): void {
    this.loadPeriods();
    this.loadInsights();
  }

  loadPeriods(): void {
    this.loadingSubject.next(true);
    this.apiService.getPeriods().subscribe({
      next: (response) => {
        this.periodsSubject.next(response.data || []);
        this.loadingSubject.next(false);
      },
      error: () => {
        this.loadingSubject.next(false);
      },
    });
  }

  loadInsights(): void {
    this.apiService.getCycleInsights().subscribe({
      next: (response) => {
        this.insightsSubject.next(response.data || null);
      },
      error: () => {
        this.insightsSubject.next(null);
      },
    });
  }

  getPeriods(): Period[] {
    return this.periodsSubject.value;
  }

  createPeriod(data: CreatePeriodRequest): Observable<ApiResponse<Period>> {
    return this.apiService.createPeriod(data).pipe(
      tap(() => {
        this.refreshAll();
      }),
    );
  }

  updatePeriod(id: number, data: UpdatePeriodRequest): Observable<ApiResponse<Period>> {
    return this.apiService.updatePeriod(id, data).pipe(
      tap(() => {
        this.refreshAll();
      }),
    );
  }

  deletePeriod(id: number): Observable<ApiResponse<null>> {
    return this.apiService.deletePeriod(id).pipe(
      tap(() => {
        this.refreshAll();
      }),
    );
  }

  daysUntilNextPeriod(nextPeriodDate: string): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextDate = new Date(nextPeriodDate);
    nextDate.setHours(0, 0, 0, 0);
    const diff = nextDate.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  calculateCycleLength(startDate: string, nextPeriodDate: string): number {
    const start = new Date(startDate);
    const next = new Date(nextPeriodDate);
    const diff = next.getTime() - start.getTime();
    return Math.round(diff / (1000 * 60 * 60 * 24));
  }

  calculatePeriodDuration(startDate: string, endDate?: string | null): number | null {
    if (!endDate) return null;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = end.getTime() - start.getTime();
    return Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)) + 1);
  }

  getAveragePeriodDuration(): number {
    const insights = this.insightsSubject.value;
    if (insights) return insights.averagePeriodDuration;

    const periods = this.periodsSubject.value.filter((p) => p.endDate);
    if (periods.length === 0) return 5;

    let totalDays = 0;
    periods.forEach((period) => {
      const duration = this.calculatePeriodDuration(period.startDate, period.endDate);
      if (duration) totalDays += duration;
    });

    return Math.round(totalDays / periods.length);
  }
}
