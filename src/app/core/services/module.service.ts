import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { Module, CreateModuleDto, UpdateModuleDto } from '@core/models';
import { NotificationService } from '@core/services/notification.service';

@Injectable({ providedIn: 'root' })
export class ModuleService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);

  // State signals
  private readonly _modules = signal<Module[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly modules = this._modules.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  loadModules(sprintId?: number): void {
    this._isLoading.set(true);
    // Use path-param endpoint when filtering by sprint
    const url = sprintId
      ? `${environment.apiBaseUrl}${API_ENDPOINTS.MODULES.BY_SPRINT(sprintId)}`
      : `${environment.apiBaseUrl}${API_ENDPOINTS.MODULES.BASE}`;

    this.http.get<Module[]>(url).pipe(
      tap(modules => {
        this._modules.set(modules);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load modules';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  createModule(dto: CreateModuleDto, callback?: () => void): void {
    this._isLoading.set(true);
    this.http.post<Module>(`${environment.apiBaseUrl}${API_ENDPOINTS.MODULES.BASE}`, dto).pipe(
      tap(newModule => {
        this._modules.update(modules => [...modules, newModule]);
        this.notification.success('Module created successfully');
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to create module';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  updateModule(id: number, dto: UpdateModuleDto, callback?: () => void): void {
    this._isLoading.set(true);
    // Backend returns `true` on success
    this.http.put<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.MODULES.BY_ID(id)}`, dto).pipe(
      tap(() => {
        this.notification.success('Module updated successfully');
        this.loadModules(); // Reload to get fresh data
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to update module';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  deleteModule(id: number): void {
    this._isLoading.set(true);
    // Backend returns `true` on success
    this.http.delete<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.MODULES.BY_ID(id)}`).pipe(
      tap(() => {
        this._modules.update(modules => modules.filter(m => m.id !== id));
        this.notification.success('Module deleted successfully');
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to delete module';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }
}
