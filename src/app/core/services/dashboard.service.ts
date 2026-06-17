import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { DashboardSummary, PassFailData, DefectDistributionData, RecentDefect } from '@core/models';
import { NotificationService } from '@core/services/notification.service';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);

  // State signals
  private readonly _summary = signal<DashboardSummary | null>(null);
  private readonly _passFail = signal<PassFailData | null>(null);
  private readonly _defectDistribution = signal<DefectDistributionData | null>(null);
  private readonly _recentDefects = signal<RecentDefect[]>([]);
  private readonly _isLoading = signal(false);

  // Public read-only signals
  readonly summary = this._summary.asReadonly();
  readonly passFail = this._passFail.asReadonly();
  readonly defectDistribution = this._defectDistribution.asReadonly();
  readonly recentDefects = this._recentDefects.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  loadSummary(): void {
    this.http.get<DashboardSummary>(`${environment.apiBaseUrl}${API_ENDPOINTS.DASHBOARD.SUMMARY}`).pipe(
      tap(data => this._summary.set(data)),
      catchError(error => {
        this.notification.error('Failed to load dashboard summary');
        return of(null);
      })
    ).subscribe();
  }

  loadPassFail(): void {
    this.http.get<PassFailData>(`${environment.apiBaseUrl}${API_ENDPOINTS.DASHBOARD.PASS_FAIL}`).pipe(
      tap(data => this._passFail.set(data)),
      catchError(error => {
        this.notification.error('Failed to load pass/fail data');
        return of(null);
      })
    ).subscribe();
  }

  loadDefectDistribution(): void {
    this.http.get<DefectDistributionData>(`${environment.apiBaseUrl}${API_ENDPOINTS.DASHBOARD.DEFECT_DISTRIBUTION}`).pipe(
      tap(data => this._defectDistribution.set(data)),
      catchError(error => {
        this.notification.error('Failed to load defect distribution');
        return of(null);
      })
    ).subscribe();
  }

  loadRecentDefects(): void {
    this.http.get<RecentDefect[]>(`${environment.apiBaseUrl}${API_ENDPOINTS.DASHBOARD.RECENT_DEFECTS}`).pipe(
      tap(data => this._recentDefects.set(data || [])),
      catchError(error => {
        this.notification.error('Failed to load recent defects');
        return of([]);
      })
    ).subscribe();
  }

  loadAll(): void {
    this._isLoading.set(true);
    this.loadSummary();
    this.loadPassFail();
    this.loadDefectDistribution();
    this.loadRecentDefects();
    // Simple approach: set loading false after a short delay (all calls are parallel)
    setTimeout(() => this._isLoading.set(false), 500);
  }
}
