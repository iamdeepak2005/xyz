import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, of, Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { Workspace, WorkspaceMember, CreateWorkspaceDto, AddWorkspaceMemberDto } from '@core/models';
import { NotificationService } from '@core/services/notification.service';
import { AuthService } from '@core/auth/auth.service';

@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);
  private readonly auth = inject(AuthService);

  // State signals
  private readonly _members = signal<WorkspaceMember[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly members = this._members.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  /** Load members for the current workspace */
  loadMembers(workspaceId?: number): void {
    const wsId = workspaceId ?? this.auth.workspaceId();
    if (!wsId) return;

    this._isLoading.set(true);
    this.http.get<WorkspaceMember[]>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.WORKSPACES.MEMBERS(wsId)}`
    ).pipe(
      tap(members => {
        this._members.set(members || []);
        this._error.set(null);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to load workspace members';
        this._error.set(msg);
        this.notification.error(msg);
        return of([]);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  /** Create a new workspace */
  createWorkspace(dto: CreateWorkspaceDto, callback?: (ws: Workspace) => void): void {
    this._isLoading.set(true);
    this.http.post<Workspace>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.WORKSPACES.BASE}`, dto
    ).pipe(
      tap(ws => {
        this.notification.success('Workspace created successfully');
        if (callback) callback(ws);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to create workspace';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  /** Add a member to a workspace */
  addMember(dto: AddWorkspaceMemberDto, workspaceId?: number, callback?: () => void): void {
    const wsId = workspaceId ?? this.auth.workspaceId();
    if (!wsId) return;

    this._isLoading.set(true);
    this.http.post<any>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.WORKSPACES.ADD_MEMBER(wsId)}`, dto
    ).pipe(
      tap(() => {
        this.notification.success('Member added successfully');
        this.loadMembers(wsId);
        if (callback) callback();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Failed to add member';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  /** Get members as Observable (for one-off lookups) */
  getMembersOnce(workspaceId?: number): Observable<WorkspaceMember[]> {
    const wsId = workspaceId ?? this.auth.workspaceId();
    if (!wsId) return of([]);

    return this.http.get<WorkspaceMember[]>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.WORKSPACES.MEMBERS(wsId)}`
    ).pipe(
      catchError(error => {
        const msg = error.error?.message || 'Failed to load workspace members';
        this.notification.error(msg);
        return of([]);
      })
    );
  }
}
