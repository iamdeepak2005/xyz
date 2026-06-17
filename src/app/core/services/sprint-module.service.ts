import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { SprintModule, CreateSprintModuleDto } from '@core/models';
import { NotificationService } from '@core/services/notification.service';

@Injectable({ providedIn: 'root' })
export class SprintModuleService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);

  // State signals
  private readonly _sprintModules = signal<SprintModule[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly sprintModules = this._sprintModules.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  loadBySprintId(sprintId: number): void {
    this._isLoading.set(true);
    this.http.get<SprintModule[]>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.SPRINT_MODULES.BY_SPRINT(sprintId)}`
    ).pipe(
      tap(items => {
        this._sprintModules.set(items || []);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load sprint modules';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  assign(dto: CreateSprintModuleDto, callback?: () => void): void {
    this._isLoading.set(true);
    this.http.post<SprintModule>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.SPRINT_MODULES.BASE}`, dto
    ).pipe(
      tap(newMapping => {
        this._sprintModules.update(items => [...items, newMapping]);
        this.notification.success('Module assigned to sprint successfully');
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to assign module to sprint';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  remove(id: number, callback?: () => void): void {
    this._isLoading.set(true);
    this.http.delete<boolean>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.SPRINT_MODULES.BY_ID(id)}`
    ).pipe(
      tap(() => {
        this._sprintModules.update(items => items.filter(i => i.id !== id));
        this.notification.success('Module unassigned from sprint');
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to unassign module from sprint';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }
}
