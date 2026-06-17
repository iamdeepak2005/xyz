import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of, Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { Execution, ExecuteTestCaseDto, UpdateExecutionDto } from '@core/models';
import { NotificationService } from '@core/services/notification.service';

@Injectable({ providedIn: 'root' })
export class ExecutionService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);

  // State signals
  private readonly _executions = signal<Execution[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly executions = this._executions.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  loadExecutions(testCaseId?: number): void {
    this._isLoading.set(true);
    // Use path-param endpoint when filtering by test case
    const url = testCaseId
      ? `${environment.apiBaseUrl}${API_ENDPOINTS.TEST_EXECUTIONS.BY_TEST_CASE(testCaseId)}`
      : `${environment.apiBaseUrl}${API_ENDPOINTS.TEST_EXECUTIONS.BASE}`;

    this.http.get<Execution[]>(url).pipe(
      tap(executions => {
        this._executions.set(executions || []);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load executions';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  executeTestCase(dto: ExecuteTestCaseDto, callback?: () => void): void {
    this._isLoading.set(true);
    this.http.post<Execution>(`${environment.apiBaseUrl}${API_ENDPOINTS.TEST_EXECUTIONS.BASE}`, dto).pipe(
      tap(newExecution => {
        this._executions.update(executions => {
          // If same testcase execution exists, replace it; otherwise add
          const index = executions.findIndex(e => e.testCaseId === newExecution.testCaseId);
          if (index !== -1) {
            return executions.map((e, idx) => idx === index ? newExecution : e);
          }
          return [newExecution, ...executions];
        });
        this.notification.success('Execution recorded successfully');
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to save execution';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  updateExecution(id: number, dto: UpdateExecutionDto, callback?: () => void): void {
    this._isLoading.set(true);
    // Backend returns `true` on success
    this.http.put<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.TEST_EXECUTIONS.BY_ID(id)}`, dto).pipe(
      tap(() => {
        this.notification.success('Execution updated successfully');
        this.loadExecutions(); // Reload to get fresh data
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to update execution';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  deleteExecution(id: number): void {
    this._isLoading.set(true);
    this.http.delete<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.TEST_EXECUTIONS.BY_ID(id)}`).pipe(
      tap(() => {
        this._executions.update(executions => executions.filter(e => e.id !== id));
        this.notification.success('Execution deleted successfully');
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to delete execution';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  loadExecutionsByTestCase(testCaseId: number): Observable<Execution[]> {
    return this.http.get<Execution[]>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.TEST_EXECUTIONS.BY_TEST_CASE(testCaseId)}`
    ).pipe(
      catchError(error => {
        const msg = error.error?.message || 'Failed to load execution history';
        this.notification.error(msg);
        return of([]);
      })
    );
  }
}
