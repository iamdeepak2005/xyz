import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of, Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { Defect, CreateDefectDto, UpdateDefectDto, DefectStatus } from '@core/models';
import { NotificationService } from '@core/services/notification.service';

@Injectable({ providedIn: 'root' })
export class DefectService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);

  // State signals
  private readonly _defects = signal<Defect[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly defects = this._defects.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  loadDefects(): void {
    this._isLoading.set(true);
    this.http.get<Defect[]>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.BASE}`).pipe(
      tap(defects => {
        this._defects.set(defects || []);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load defects';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  loadOpenDefects(): void {
    this._isLoading.set(true);
    this.http.get<Defect[]>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.OPEN}`).pipe(
      tap(defects => {
        this._defects.set(defects || []);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load open defects';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  loadDefectsBySeverity(severity: string): void {
    this._isLoading.set(true);
    this.http.get<Defect[]>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.BY_SEVERITY(severity)}`).pipe(
      tap(defects => {
        this._defects.set(defects || []);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load defects';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  loadDefectById(id: number): Observable<Defect> {
    return this.http.get<Defect>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.BY_ID(id)}`).pipe(
      catchError(error => {
        const msg = error.error?.message || 'Failed to load defect details';
        this.notification.error(msg);
        throw error;
      })
    );
  }

  createDefect(dto: CreateDefectDto, callback?: () => void): void {
    this._isLoading.set(true);
    this.http.post<Defect>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.BASE}`, dto).pipe(
      tap(newDefect => {
        this._defects.update(defects => [newDefect, ...defects]);
        this.notification.success('Defect logged successfully');
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to log defect';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  updateDefect(id: number, dto: UpdateDefectDto, callback?: () => void): void {
    this._isLoading.set(true);
    // Backend returns `true` on success
    this.http.put<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.BY_ID(id)}`, dto).pipe(
      tap(() => {
        this.notification.success('Defect updated successfully');
        this.loadDefects(); // Reload to get fresh data
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to update defect';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  // Use PUT /api/Defects/{id} with status in the DTO (no separate /status endpoint)
  updateDefectStatus(id: number, status: DefectStatus, callback?: () => void): void {
    this.updateDefect(id, { status } as UpdateDefectDto, callback);
  }

  deleteDefect(id: number): void {
    this._isLoading.set(true);
    this.http.delete<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.BY_ID(id)}`).pipe(
      tap(() => {
        this._defects.update(defects => defects.filter(d => d.id !== id));
        this.notification.success('Defect deleted successfully');
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to delete defect';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }
}
