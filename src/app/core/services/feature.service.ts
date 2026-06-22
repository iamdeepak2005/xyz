import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of, Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { Feature, CreateFeatureDto, UpdateFeatureDto } from '@core/models';
import { NotificationService } from '@core/services/notification.service';
import { AuthService } from '@core/auth/auth.service';

@Injectable({ providedIn: 'root' })
export class FeatureService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);
  private readonly auth = inject(AuthService);

  // State signals
  private readonly _features = signal<Feature[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly features = this._features.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  loadFeatures(moduleId?: number): void {
    this._isLoading.set(true);
    // Use path-param endpoint when filtering by module
    const url = moduleId
      ? `${environment.apiBaseUrl}${API_ENDPOINTS.FEATURES.BY_MODULE(moduleId)}`
      : `${environment.apiBaseUrl}${API_ENDPOINTS.FEATURES.BASE}`;

    this.http.get<Feature[]>(url).pipe(
      tap(features => {
        this._features.set(features);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load features';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  /** Load single feature for edit preload (workspace-scoped) */
  loadFeatureById(id: number): Observable<Feature> {
    const wsId = this.auth.workspaceId() || 0;
    return this.http.get<Feature>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.FEATURES.BY_ID_WORKSPACE(id, wsId)}`
    ).pipe(
      catchError(error => {
        const msg = error.error?.message || 'Failed to load feature details';
        this.notification.error(msg);
        throw error;
      })
    );
  }

  createFeature(dto: CreateFeatureDto, callback?: () => void): void {
    this._isLoading.set(true);
    this.http.post<Feature>(`${environment.apiBaseUrl}${API_ENDPOINTS.FEATURES.BASE}`, dto).pipe(
      tap(newFeature => {
        this._features.update(features => [...features, newFeature]);
        this.notification.success('Feature created successfully');
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to create feature';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  updateFeature(id: number, dto: UpdateFeatureDto, callback?: () => void): void {
    this._isLoading.set(true);
    // Backend returns `true` on success
    this.http.put<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.FEATURES.BY_ID(id)}`, dto).pipe(
      tap(() => {
        this.notification.success('Feature updated successfully');
        this.loadFeatures(); // Reload to get fresh data
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to update feature';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  deleteFeature(id: number): void {
    this._isLoading.set(true);
    // Backend returns `true` on success
    this.http.delete<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.FEATURES.BY_ID(id)}`).pipe(
      tap(() => {
        this._features.update(features => features.filter(f => f.id !== id));
        this.notification.success('Feature deleted successfully');
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to delete feature';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }
}
