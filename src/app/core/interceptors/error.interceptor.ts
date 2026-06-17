import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const router = inject(Router);
  const notification = inject(NotificationService);
  const platformId = inject(PLATFORM_ID);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      switch (error.status) {
        case 401:
          if (isPlatformBrowser(platformId)) {
            localStorage.clear();
            sessionStorage.clear();
          }
          router.navigate(['/auth/login']);
          notification.error('Session expired. Please sign in again.');
          break;

        case 403:
          notification.error('You do not have permission to perform this action.');
          break;

        case 404:
          notification.error('The requested resource was not found.');
          break;

        case 422:
          // Validation errors — let the component handle
          break;

        case 0:
          notification.error('Unable to connect to the server. Please check your network.');
          break;

        default:
          if (error.status >= 500) {
            notification.error('An unexpected server error occurred. Please try again.');
          }
          break;
      }

      return throwError(() => error);
    })
  );
};
