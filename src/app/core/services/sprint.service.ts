import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { Sprint, CreateSprintDto, UpdateSprintDto } from '@core/models';
import { NotificationService } from '@core/services/notification.service';

@Injectable({ providedIn: 'root' })
export class SprintService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);

  // State signals
  private readonly _sprints = signal<Sprint[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly sprints = this._sprints.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly activeSprint = computed(() =>
    this._sprints().find(s => !s.isClosed) || null
  );

  loadSprints(): void {
    this._isLoading.set(true);
    this.http.get<Sprint[]>(`${environment.apiBaseUrl}${API_ENDPOINTS.SPRINTS.BASE}`).pipe(
      tap(sprints => {
        this._sprints.set(sprints);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load sprints';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  createSprint(dto: CreateSprintDto, callback?: (newSprint: Sprint) => void): void {
    this._isLoading.set(true);
    this.http.post<Sprint>(`${environment.apiBaseUrl}${API_ENDPOINTS.SPRINTS.BASE}`, dto).pipe(
      tap(newSprint => {
        this._sprints.update(sprints => [...sprints, newSprint]);
        this.notification.success('Sprint created successfully');
        if (callback) callback(newSprint);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to create sprint';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  updateSprint(id: number, dto: UpdateSprintDto, callback?: () => void): void {
    this._isLoading.set(true);
    // Backend returns `true` on success, not the updated entity
    this.http.put<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.SPRINTS.BY_ID(id)}`, dto).pipe(
      tap(() => {
        this.notification.success('Sprint updated successfully');
        this.loadSprints(); // Reload to get fresh data
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to update sprint';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  deleteSprint(id: number): void {
    this._isLoading.set(true);
    // Backend returns `true` on success
    this.http.delete<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.SPRINTS.BY_ID(id)}`).pipe(
      tap(() => {
        this._sprints.update(sprints => sprints.filter(s => s.id !== id));
        this.notification.success('Sprint deleted successfully');
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to delete sprint';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }
}
