import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Réserve une route aux utilisateurs connectés, puis les ramène à la page demandée. */
export const authGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);

  return (
    inject(AuthService).isAuthenticated() ||
    router.createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } })
  );
};
