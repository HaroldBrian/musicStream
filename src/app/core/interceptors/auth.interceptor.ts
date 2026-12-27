import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

/**
 * Ajoute le jeton JWT aux appels vers l'API, et seulement vers elle.
 * Si l'API refuse le jeton (401), la session est fermée.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!req.url.startsWith(`${environment.apiUrl}/`) || !authService.isAuthenticated()) {
    return next(req);
  }

  const authReq = req.clone({ setHeaders: { Authorization: `Bearer ${authService.getToken()}` } });

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        authService.logout();
        router.navigate(['/auth/login']);
      }
      return throwError(() => error);
    })
  );
};
