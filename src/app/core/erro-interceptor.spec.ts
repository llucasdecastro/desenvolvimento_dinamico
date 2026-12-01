import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { erroInterceptor } from './erro-interceptor';
import { AuthService } from './auth-service';
import { API_URL } from './api';

describe('erroInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;
  let router: jasmine.SpyObj<Router>;
  let auth: AuthService;

  beforeEach(() => {
    localStorage.clear();
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([erroInterceptor])),
        provideHttpClientTesting(),
        { provide: Router, useValue: router }
      ]
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('401: apaga o token, vai para /entrar e ainda entrega o erro à tela', () => {
    localStorage.setItem('token', 'inventado');
    let status = 0;
    client.get(`${API_URL}/auth/me`).subscribe({ error: e => (status = e.status) });
    http.expectOne(`${API_URL}/auth/me`).flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(auth.token()).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/entrar']);
    expect(status).toBe(401);
  });

  it('400 (senha errada): passa direto, sem sair nem redirecionar', () => {
    localStorage.setItem('token', 'valido');
    let status = 0;
    client.post(`${API_URL}/auth/login`, {}).subscribe({ error: e => (status = e.status) });
    http.expectOne(`${API_URL}/auth/login`).flush({}, { status: 400, statusText: 'Bad Request' });
    expect(auth.token()).toBe('valido');
    expect(router.navigate).not.toHaveBeenCalled();
    expect(status).toBe(400);
  });

  it('200: nada acontece', () => {
    client.get(`${API_URL}/auth/me`).subscribe();
    http.expectOne(`${API_URL}/auth/me`).flush({});
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
