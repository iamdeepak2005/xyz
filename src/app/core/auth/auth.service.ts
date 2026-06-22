import { Injectable, inject, signal, computed, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { tap, catchError, of, Observable } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { User, LoginRequest, LoginResponse, RegisterRequest, Workspace } from '@core/models';
import { NotificationService } from '@core/services/notification.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly dialog = inject(MatDialog);

  // State signals
  private readonly _currentUser = signal<User | null>(null);
  private readonly _token = signal<string | null>(null);
  private readonly _isLoading = signal(false);
  private readonly _currentWorkspaceId = signal<number | null>(null);
  private readonly _currentWorkspaceName = signal<string | null>(null);
  private readonly _currentRole = signal<string | null>(null);
  private readonly _workspaces = signal<Workspace[]>([]);

  // Public read-only signals
  readonly currentUser = this._currentUser.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly workspaceId = this._currentWorkspaceId.asReadonly();
  readonly workspaceName = this._currentWorkspaceName.asReadonly();
  readonly currentRole = this._currentRole.asReadonly();
  readonly workspaces = this._workspaces.asReadonly();

  readonly isAuthenticated = computed(() => !!this._token());

  readonly userInitials = computed(() => {
    const user = this._currentUser();
    if (!user) return '??';
    const parts = user.fullName.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return user.fullName.substring(0, 2).toUpperCase();
  });

  readonly userDisplayName = computed(() => {
    return this._currentUser()?.fullName || 'User';
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
      const workspaceId = localStorage.getItem('workspaceId');
      const workspaceName = localStorage.getItem('workspaceName');
      const workspaceRole = localStorage.getItem('workspaceRole');

      if (token && userStr) {
        this._token.set(token);
        try {
          this._currentUser.set(JSON.parse(userStr));
        } catch {
          this.logout();
        }
      }

      if (workspaceId) {
        this._currentWorkspaceId.set(Number(workspaceId));
      }
      if (workspaceName) {
        this._currentWorkspaceName.set(workspaceName);
      }
      if (workspaceRole) {
        this._currentRole.set(workspaceRole);
      }
    }
  }

  login(credentials: LoginRequest, rememberMe: boolean): void {
    this._isLoading.set(true);
    this.http.post<LoginResponse>(`${environment.apiBaseUrl}${API_ENDPOINTS.AUTH.LOGIN}`, credentials).pipe(
      tap(res => {
        // Backend returns flat: { token, email, fullName, userId? }
        this._token.set(res.token);
        const user: User = {
          userId: res.userId,
          email: res.email,
          fullName: res.fullName,
        };
        this._currentUser.set(user);

        if (isPlatformBrowser(this.platformId)) {
          const storage = rememberMe ? localStorage : sessionStorage;
          storage.setItem('token', res.token);
          storage.setItem('user', JSON.stringify(user));
        }

        this.notification.success('Welcome back to QA Platform!');

        // After login, fetch workspaces and handle workspace selection
        this.fetchAndSelectWorkspace();
      }),
      catchError(error => {
        const msg = error.error?.message || 'Login failed. Please check your credentials.';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
  }

  private fetchAndSelectWorkspace(): void {
    this.http.get<Workspace[]>(`${environment.apiBaseUrl}${API_ENDPOINTS.WORKSPACES.BASE}`).pipe(
      tap(workspaces => {
        this._workspaces.set(workspaces || []);
        if (workspaces && workspaces.length === 1) {
          // Auto-select single workspace
          this.setWorkspace(workspaces[0].id, workspaces[0].name);
          this.router.navigate(['/dashboard']);
        } else if (workspaces && workspaces.length > 1) {
          // Show workspace selector dialog
          this.openWorkspaceSelector(workspaces);
        } else {
          // No workspaces — navigate to dashboard
          this.router.navigate(['/dashboard']);
        }
      }),
      catchError(() => {
        // If workspace fetch fails, still navigate to dashboard
        this.router.navigate(['/dashboard']);
        return of([]);
      })
    ).subscribe();
  }

  private openWorkspaceSelector(workspaces: Workspace[]): void {
    // Lazy import to avoid circular dependency
    import('@shared/components/workspace-selector-dialog/workspace-selector-dialog').then(m => {
      const dialogRef = this.dialog.open(m.WorkspaceSelectorDialogComponent, {
        width: '500px',
        disableClose: true,
        data: { workspaces }
      });

      dialogRef.afterClosed().subscribe((selected: Workspace | null) => {
        if (selected) {
          this.setWorkspace(selected.id, selected.name);
        }
        this.router.navigate(['/dashboard']);
      });
    });
  }

  setWorkspace(workspaceId: number, workspaceName?: string, role?: string): void {
    this._currentWorkspaceId.set(workspaceId);
    if (workspaceName) {
      this._currentWorkspaceName.set(workspaceName);
    }
    if (role) {
      this._currentRole.set(role);
    }

    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('workspaceId', workspaceId.toString());
      if (workspaceName) {
        localStorage.setItem('workspaceName', workspaceName);
      }
      if (role) {
        localStorage.setItem('workspaceRole', role);
      }
    }
  }

  register(dto: RegisterRequest): Observable<any> {
    this._isLoading.set(true);
    return this.http.post<any>(`${environment.apiBaseUrl}${API_ENDPOINTS.AUTH.REGISTER}`, dto).pipe(
      tap(() => {
        this.notification.success('Registration successful! Please sign in.');
        this.router.navigate(['/auth/login']);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Registration failed. Please try again.';
        this.notification.error(msg);
        throw error;
      }),
      tap(() => this._isLoading.set(false), () => this._isLoading.set(false))
    );
  }

  logout(): void {
    this._token.set(null);
    this._currentUser.set(null);
    this._currentWorkspaceId.set(null);
    this._currentWorkspaceName.set(null);
    this._currentRole.set(null);
    this._workspaces.set([]);

    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('workspaceId');
      localStorage.removeItem('workspaceName');
      localStorage.removeItem('workspaceRole');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
    }

    this.router.navigate(['/auth/login']);
  }

  /** Reload workspace list (e.g. for workspace switcher) */
  loadWorkspaces(): void {
    this.http.get<Workspace[]>(`${environment.apiBaseUrl}${API_ENDPOINTS.WORKSPACES.BASE}`).pipe(
      tap(workspaces => this._workspaces.set(workspaces || [])),
      catchError(() => of([]))
    ).subscribe();
  }
}
