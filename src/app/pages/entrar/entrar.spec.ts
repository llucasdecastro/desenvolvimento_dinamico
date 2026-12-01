import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { Entrar } from './entrar';
import { API_URL } from '../../core/api';

describe('Entrar', () => {
  let fixture: ComponentFixture<Entrar>;
  let componente: Entrar;
  let http: HttpTestingController;
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    localStorage.clear();
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    await TestBed.configureTestingModule({
      imports: [Entrar],
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: Router, useValue: router }]
    }).compileComponents();
    fixture = TestBed.createComponent(Entrar);
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => localStorage.clear());

  it('senha errada mostra a mensagem', () => {
    componente.usuario.set('emilys');
    componente.senha.set('errada');
    componente.entrar();
    http.expectOne(`${API_URL}/auth/login`).flush({}, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();
    expect(componente.erro()).toBe('Usuário ou senha inválidos.');
    expect(fixture.nativeElement.textContent).toContain('Usuário ou senha inválidos.');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('senha certa vai para /perfil', () => {
    componente.usuario.set('emilys');
    componente.senha.set('emilyspass');
    componente.entrar();
    http.expectOne(`${API_URL}/auth/login`).flush({ accessToken: 'tok' });
    expect(router.navigate).toHaveBeenCalledWith(['/perfil']);
  });
});
