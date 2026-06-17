import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { TestCase, CreateTestCaseDto, UpdateTestCaseDto } from '@core/models';
import { NotificationService } from '@core/services/notification.service';

@Injectable({ providedIn: 'root' })
export class TestCaseService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);

  // State signals
  private readonly _testCases = signal<TestCase[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly testCases = this._testCases.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  loadTestCases(featureId?: number): void {
    this._isLoading.set(true);
    // Use path-param endpoint when filtering by feature
    const url = featureId
      ? `${environment.apiBaseUrl}${API_ENDPOINTS.TEST_CASES.BY_FEATURE(featureId)}`
      : `${environment.apiBaseUrl}${API_ENDPOINTS.TEST_CASES.BASE}`;

    this.http.get<TestCase[]>(url).pipe(
      tap(testCases => {
        this._testCases.set(testCases || []);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load test cases';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  createTestCase(dto: CreateTestCaseDto, callback?: () => void): void {
    this._isLoading.set(true);
    this.http.post<TestCase>(`${environment.apiBaseUrl}${API_ENDPOINTS.TEST_CASES.BASE}`, dto).pipe(
      tap(newTestCase => {
        this._testCases.update(cases => [newTestCase, ...cases]);
        this.notification.success('Test Case created successfully');
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to create test case';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  updateTestCase(id: number, dto: UpdateTestCaseDto, callback?: () => void): void {
    this._isLoading.set(true);
    // Backend returns `true` on success
    this.http.put<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.TEST_CASES.BY_ID(id)}`, dto).pipe(
      tap(() => {
        this.notification.success('Test Case updated successfully');
        this.loadTestCases(); // Reload to get fresh data
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to update test case';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  deleteTestCase(id: number): void {
    this._isLoading.set(true);
    // Backend returns `true` on success
    this.http.delete<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.TEST_CASES.BY_ID(id)}`).pipe(
      tap(() => {
        this._testCases.update(cases => cases.filter(c => c.id !== id));
        this.notification.success('Test Case deleted successfully');
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to delete test case';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }
}
