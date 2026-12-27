import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { openSession } from '../../../testing/fixtures';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let api: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    openSession();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });
    http = TestBed.inject(HttpClient);
    api = TestBed.inject(HttpTestingController);
  });

  it("ajoute le jeton aux appels vers l'API", () => {
    http.get(`${environment.apiUrl}/songs`).subscribe();

    const { request } = api.expectOne(`${environment.apiUrl}/songs`);
    expect(request.headers.get('Authorization')).toMatch(/^Bearer header\./);
  });

  it("n'envoie pas le jeton à un autre site", () => {
    http.get('https://example.com/cover.jpg').subscribe();

    const { request } = api.expectOne('https://example.com/cover.jpg');
    expect(request.headers.has('Authorization')).toBe(false);
  });

  it("ferme la session quand l'API répond 401", () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    http.get(`${environment.apiUrl}/songs`).subscribe({ error: () => undefined });

    api.expectOne(`${environment.apiUrl}/songs`).flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/auth/login']);
  });
});
