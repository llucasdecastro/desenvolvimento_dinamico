import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Perfil } from './perfil';
import { API_URL } from '../../core/api';

describe('Perfil', () => {
  let fixture: ComponentFixture<Perfil>;
  let componente: Perfil;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Perfil],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    fixture = TestBed.createComponent(Perfil);
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(`${API_URL}/auth/me`).flush({
      id: 1, username: 'emilys', firstName: 'Emily', lastName: 'Johnson', email: 'emily@x.com'
    });
    fixture.detectChanges();
  });

  it('mostra "Olá, Emily"', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Olá, Emily Johnson');
  });

  it('CEP existente mostra o endereço', () => {
    componente.cep.set('40140-110');
    componente.buscarCep();
    http.expectOne('https://viacep.com.br/ws/40140110/json/').flush({
      logradouro: 'Avenida Sete de Setembro', bairro: 'Barra', localidade: 'Salvador', uf: 'BA'
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Salvador/BA');
  });

  it('CEP inexistente mostra "CEP não encontrado."', () => {
    componente.cep.set('99999-999');
    componente.buscarCep();
    http.expectOne('https://viacep.com.br/ws/99999999/json/').flush({ erro: 'true' });
    fixture.detectChanges();
    expect(componente.mensagemCep()).toBe('CEP não encontrado.');
    expect(componente.endereco()).toBeNull();
  });
});
