import { Injectable, inject, signal, computed, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { tap, catchError, of, Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { User, LoginRequest, LoginResponse, RegisterRequest } from '@core/models';
import { NotificationService } from '@core/services/notification.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  // State signals
  private readonly _currentUser = signal<User | null>(null);
  private readonly _token = signal<string | null>(null);
  private readonly _isLoading = signal(false);

  // Public read-only signals
  readonly currentUser = this._currentUser.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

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

      if (token && userStr) {
        this._token.set(token);
        try {
          this._currentUser.set(JSON.parse(userStr));
        } catch {
          this.logout();
        }
      }
    }
  }

  login(credentials: LoginRequest, rememberMe: boolean): void {
    this._isLoading.set(true);
    this.http.post<LoginResponse>(`${environment.apiBaseUrl}${API_ENDPOINTS.AUTH.LOGIN}`, credentials).pipe(
      tap(res => {
        // Backend returns flat: { token, email, fullName }
        this._token.set(res.token);
        const user: User = {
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
        this.router.navigate(['/dashboard']);
      }),
      catchError(error => {
        const msg = error.error?.message || 'Login failed. Please check your credentials.';
        this.notification.error(msg);
        return of(null);
      })
    ).subscribe(() => this._isLoading.set(false));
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

    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
    }

    this.router.navigate(['/auth/login']);
  }
}
