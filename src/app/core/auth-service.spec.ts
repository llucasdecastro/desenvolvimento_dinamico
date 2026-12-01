import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth-service';
import { API_URL } from './api';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('senha certa: guarda o token no localStorage', () => {
    auth.entrar('emilys', 'emilyspass').subscribe();
    const req = http.expectOne(`${API_URL}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: 'emilys', password: 'emilyspass' });
    req.flush({ accessToken: 'abc.def.ghi' });
    expect(auth.token()).toBe('abc.def.ghi');
  });

  it('senha errada (400): o token nunca é gravado', () => {
    let falhou = false;
    auth.entrar('emilys', 'errada').subscribe({ error: () => (falhou = true) });
    http.expectOne(`${API_URL}/auth/login`).flush(
      { message: 'Invalid credentials' },
      { status: 400, statusText: 'Bad Request' }
    );
    expect(falhou).toBeTrue();
    expect(auth.token()).toBeNull();
  });

  it('perfil chama /auth/me', () => {
    auth.perfil().subscribe();
    const req = http.expectOne(`${API_URL}/auth/me`);
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('sair apaga o token', () => {
    localStorage.setItem('token', 'x');
    auth.sair();
    expect(auth.token()).toBeNull();
  });
});
