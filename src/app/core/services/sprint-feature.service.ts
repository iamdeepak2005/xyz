import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { SprintFeature, CreateSprintFeatureDto } from '@core/models';
import { NotificationService } from '@core/services/notification.service';

@Injectable({ providedIn: 'root' })
export class SprintFeatureService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);

  // State signals
  private readonly _sprintFeatures = signal<SprintFeature[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly sprintFeatures = this._sprintFeatures.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  loadBySprintId(sprintId: number): void {
    this._isLoading.set(true);
    this.http.get<SprintFeature[]>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.SPRINT_FEATURES.BY_SPRINT(sprintId)}`
    ).pipe(
      tap(items => {
        this._sprintFeatures.set(items || []);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load sprint features';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  assign(dto: CreateSprintFeatureDto, callback?: () => void): void {
    this._isLoading.set(true);
    this.http.post<SprintFeature>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.SPRINT_FEATURES.BASE}`, dto
    ).pipe(
      tap(newMapping => {
        this._sprintFeatures.update(items => [...items, newMapping]);
        this.notification.success('Feature assigned to sprint successfully');
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to assign feature to sprint';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  remove(id: number, callback?: () => void): void {
    this._isLoading.set(true);
    this.http.delete<boolean>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.SPRINT_FEATURES.BY_ID(id)}`
    ).pipe(
      tap(() => {
        this._sprintFeatures.update(items => items.filter(i => i.id !== id));
        this.notification.success('Feature unassigned from sprint');
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to unassign feature from sprint';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }
}
