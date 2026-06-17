import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { tap, catchError, of, Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { SprintReportData, DefectReportData, ExecutionReportData, ModuleReportData, ReportFilters } from '@core/models';
import { NotificationService } from '@core/services/notification.service';

// ============================================================================
// Report Service
// TODO: No /api/Reports/* endpoints exist in the backend Swagger spec yet.
// These methods are kept as stubs for future integration.
// ============================================================================

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);

  private readonly _isLoading = signal(false);
  readonly isLoading = this._isLoading.asReadonly();

  getSprintReport(sprintId?: number): Observable<SprintReportData> {
    this._isLoading.set(true);
    // TODO: Wire to backend when /api/Reports/sprint is available
    this.notification.warning('Sprint reports are not yet available from the backend.');
    this._isLoading.set(false);
    return of({
      totalTestCases: 0,
      passed: 0,
      failed: 0,
      blocked: 0,
      notExecuted: 0,
      passRate: 0,
      modules: []
    } as SprintReportData);
  }

  getDefectReport(filters?: ReportFilters): Observable<DefectReportData> {
    this._isLoading.set(true);
    // TODO: Wire to backend when /api/Reports/defect is available
    this.notification.warning('Defect reports are not yet available from the backend.');
    this._isLoading.set(false);
    return of({
      totalDefects: 0,
      bySeverity: { critical: 0, high: 0, medium: 0, low: 0 },
      byStatus: { open: 0, inProgress: 0, resolved: 0, closed: 0 },
      trend: [],
      defects: []
    } as DefectReportData);
  }

  getExecutionReport(filters?: ReportFilters): Observable<ExecutionReportData> {
    this._isLoading.set(true);
    // TODO: Wire to backend when /api/Reports/execution is available
    this.notification.warning('Execution reports are not yet available from the backend.');
    this._isLoading.set(false);
    return of({
      totalExecutions: 0,
      passed: 0,
      failed: 0,
      blocked: 0,
      passRate: 0,
      trend: [],
      executions: []
    } as ExecutionReportData);
  }

  getModuleReport(sprintId?: number): Observable<ModuleReportData> {
    this._isLoading.set(true);
    // TODO: Wire to backend when /api/Reports/module is available
    this.notification.warning('Module reports are not yet available from the backend.');
    this._isLoading.set(false);
    return of({ modules: [] } as ModuleReportData);
  }
}
