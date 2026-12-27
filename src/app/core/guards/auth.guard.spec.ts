import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { openSession } from '../../../testing/fixtures';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  const run = () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
    return TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/library' } as RouterStateSnapshot)
    );
  };

  beforeEach(() => localStorage.clear());

  it('laisse passer un utilisateur connecté', () => {
    openSession();
    expect(run()).toBe(true);
  });

  it('renvoie un visiteur vers la connexion, en gardant la page demandée', () => {
    const result = run();
    expect(result).toBeInstanceOf(UrlTree);
    expect(String(result)).toBe('/auth/login?returnUrl=%2Flibrary');
  });
});
