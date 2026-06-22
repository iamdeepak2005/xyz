import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const authService = inject(AuthService);
  const token = authService.token();

  if (token) {
    const workspaceId = authService.workspaceId();
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
    };

    if (workspaceId) {
      headers['WorkspaceId'] = workspaceId.toString();
    }

    const clonedReq = req.clone({ setHeaders: headers });
    return next(clonedReq);
  }

  return next(req);
};
