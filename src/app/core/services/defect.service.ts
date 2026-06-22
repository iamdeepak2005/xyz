import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of, Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { Defect, CreateDefectDto, UpdateDefectDto, DefectStatus } from '@core/models';
import { NotificationService } from '@core/services/notification.service';
import { WorkspaceService } from '@core/services/workspace.service';

@Injectable({ providedIn: 'root' })
export class DefectService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);
  private readonly workspaceService = inject(WorkspaceService);

  // State signals
  private readonly _rawDefects = signal<Defect[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly defects = computed(() => {
    const raw = this._rawDefects();
    const allMembers = this.workspaceService.members();
    
    return raw.map(d => {
      const assignedIdStr = localStorage.getItem(`defect_assigned_${d.id}`);
      const assignedToUserId = assignedIdStr ? Number(assignedIdStr) : undefined;
      
      const assigned = allMembers.find(member => member.userId === assignedToUserId);
      const assignedToName = assigned ? assigned.name : (assignedToUserId ? `User ${assignedToUserId}` : undefined);
      
      return {
        ...d,
        assignedToUserId,
        assignedToName
      };
    });
  });

  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  loadDefects(): void {
    this._isLoading.set(true);
    this.http.get<Defect[]>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.BASE}`).pipe(
      tap(defects => {
        this._rawDefects.set(defects || []);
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
        this._rawDefects.set(defects || []);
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
        this._rawDefects.set(defects || []);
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

  /** Load single defect for edit preload */
  loadDefectById(id: number): Observable<Defect> {
    return this.http.get<Defect>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.BY_ID(id)}`).pipe(
      tap(defect => {
        // Overlay local fields
        const assignedIdStr = localStorage.getItem(`defect_assigned_${id}`);
        if (assignedIdStr) defect.assignedToUserId = Number(assignedIdStr);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load defect details';
        this.notification.error(msg);
        throw error;
      })
    );
  }

  createDefect(dto: CreateDefectDto, callback?: () => void): void {
    this._isLoading.set(true);
    // Exclude assignedToUserId from backend payload to avoid binding issues
    const backendPayload = {
      title: dto.title,
      description: dto.description,
      severity: dto.severity,
      testExecutionId: dto.testExecutionId
    };

    this.http.post<Defect>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.BASE}`, backendPayload).pipe(
      tap(newDefect => {
        // Save assignedToUserId locally using the newly created defect's ID
        if (dto.assignedToUserId) {
          localStorage.setItem(`defect_assigned_${newDefect.id}`, dto.assignedToUserId.toString());
        }

        this._rawDefects.update(defects => [newDefect, ...defects]);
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
    // Exclude assignedToUserId from backend payload
    const backendPayload = {
      title: dto.title,
      description: dto.description,
      severity: dto.severity,
      status: dto.status
    };

    this.http.put<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.BY_ID(id)}`, backendPayload).pipe(
      tap(() => {
        // Save assignedToUserId locally
        if (dto.assignedToUserId !== undefined) {
          if (dto.assignedToUserId === null) {
            localStorage.removeItem(`defect_assigned_${id}`);
          } else {
            localStorage.setItem(`defect_assigned_${id}`, dto.assignedToUserId.toString());
          }
        }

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

  // Use PUT /api/defects/{id} with status in the DTO (no separate /status endpoint)
  updateDefectStatus(id: number, status: DefectStatus, callback?: () => void): void {
    this.updateDefect(id, { status } as UpdateDefectDto, callback);
  }

  deleteDefect(id: number): void {
    this._isLoading.set(true);
    this.http.delete<boolean>(`${environment.apiBaseUrl}${API_ENDPOINTS.DEFECTS.BY_ID(id)}`).pipe(
      tap(() => {
        // Clean up local storage on delete
        localStorage.removeItem(`defect_assigned_${id}`);

        this._rawDefects.update(defects => defects.filter(d => d.id !== id));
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
