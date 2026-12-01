import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CepService, Endereco } from './cep-service';

describe('CepService', () => {
  let servico: CepService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    servico = TestBed.inject(CepService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('40140-110: tira o traço e traduz localidade para cidade', () => {
    let resultado = null as Endereco | null;
    servico.buscar('40140-110').subscribe(e => (resultado = e));
    http.expectOne('https://viacep.com.br/ws/40140110/json/').flush({
      logradouro: 'Avenida Sete de Setembro',
      bairro: 'Barra',
      localidade: 'Salvador',
      uf: 'BA'
    });
    expect(resultado).toEqual({
      rua: 'Avenida Sete de Setembro',
      bairro: 'Barra',
      cidade: 'Salvador',
      uf: 'BA'
    });
  });

  it('99999-999: o ViaCEP responde 200 com erro, e o serviço devolve null', () => {
    let resultado: Endereco | null | undefined;
    servico.buscar('99999-999').subscribe(e => (resultado = e));
    http.expectOne('https://viacep.com.br/ws/99999999/json/').flush({ erro: 'true' });
    expect(resultado).toBeNull();
  });

  it('4014011 (7 dígitos): o ViaCEP responde 400 e o erro chega à tela', () => {
    let status = 0;
    servico.buscar('4014011').subscribe({ error: e => (status = e.status) });
    http
      .expectOne('https://viacep.com.br/ws/4014011/json/')
      .flush('<html></html>', { status: 400, statusText: 'Bad Request' });
    expect(status).toBe(400);
  });
});
