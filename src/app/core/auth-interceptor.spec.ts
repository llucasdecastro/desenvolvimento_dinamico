import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth-interceptor';
import { API_URL } from './api';

describe('authInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()]
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('com token e para a nossa API: põe o Authorization', () => {
    localStorage.setItem('token', 'meu-token');
    client.get(`${API_URL}/auth/me`).subscribe();
    const req = http.expectOne(`${API_URL}/auth/me`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer meu-token');
    req.flush({});
  });

  it('para o ViaCEP: nunca leva o token', () => {
    localStorage.setItem('token', 'meu-token');
    client.get('https://viacep.com.br/ws/40140110/json/').subscribe();
    const req = http.expectOne('https://viacep.com.br/ws/40140110/json/');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('sem token: a chamada passa como veio', () => {
    client.get(`${API_URL}/auth/me`).subscribe();
    const req = http.expectOne(`${API_URL}/auth/me`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });
});
