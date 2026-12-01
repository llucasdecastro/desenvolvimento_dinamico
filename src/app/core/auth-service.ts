import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';

export interface RespostaLogin {
  accessToken: string;
}

export interface Perfil {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}

const CHAVE_TOKEN = 'token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  // Manda usuário e senha, recebe o token e guarda.
  // Só a senha certa chega ao tap: com a errada (400) o token nunca é gravado.
  entrar(usuario: string, senha: string): Observable<RespostaLogin> {
    return this.http
      .post<RespostaLogin>(`${API_URL}/auth/login`, { username: usuario, password: senha })
      .pipe(tap(r => localStorage.setItem(CHAVE_TOKEN, r.accessToken)));
  }

  // O serviço não fala de token: quem põe o header Authorization é o interceptor.
  perfil(): Observable<Perfil> {
    return this.http.get<Perfil>(`${API_URL}/auth/me`);
  }

  token(): string | null {
    return localStorage.getItem(CHAVE_TOKEN);
  }

  sair(): void {
    localStorage.removeItem(CHAVE_TOKEN);
  }
}
