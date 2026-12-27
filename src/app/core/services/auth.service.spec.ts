import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { USER, createToken, openSession } from '../../../testing/fixtures';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const createService = () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    return TestBed.inject(AuthService);
  };

  beforeEach(() => localStorage.clear());

  it('reprend une session valide, avec un jeton en base64url', () => {
    openSession();
    expect(localStorage.getItem('token')).toMatch(/[-_]/);

    const service = createService();

    expect(service.isAuthenticated()).toBe(true);
    expect(service.getCurrentUser()?._id).toBe(USER._id);
  });

  it('oublie une session expirée', () => {
    openSession(-60);

    const service = createService();

    expect(service.isAuthenticated()).toBe(false);
    expect(service.getCurrentUser()).toBeNull();
    expect(service.getToken()).toBeNull();
  });

  it('ouvre puis ferme la session', () => {
    const service = createService();
    service.login({ email: USER.email, password: 'secret' }).subscribe();

    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiUrl}/auth/login`)
      .flush({ token: createToken(3600), user: USER });
    expect(service.isAuthenticated()).toBe(true);

    service.logout();
    expect(service.isAuthenticated()).toBe(false);
  });
});
