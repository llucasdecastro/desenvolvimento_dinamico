import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

export interface Endereco {
  rua: string;
  bairro: string;
  cidade: string;
  uf: string;
}

// Formato que o ViaCEP devolve (o nome dos campos é deles, não nosso).
interface ViaCepDTO {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean | string;
}

@Injectable({ providedIn: 'root' })
export class CepService {
  private http = inject(HttpClient);

  // Devolve null quando o CEP não existe: o ViaCEP responde 200 com { "erro": "true" }.
  buscar(cep: string): Observable<Endereco | null> {
    const digitos = cep.replace(/\D/g, ''); // tira o traço

    return this.http.get<ViaCepDTO>(`https://viacep.com.br/ws/${digitos}/json/`).pipe(
      map(dto =>
        dto.erro
          ? null
          : { rua: dto.logradouro, bairro: dto.bairro, cidade: dto.localidade, uf: dto.uf }
      )
    );
  }
}
