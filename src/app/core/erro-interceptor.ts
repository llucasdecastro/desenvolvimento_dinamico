import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth-service';

// O porteiro da volta: se o servidor responder 401 (crachá vencido ou falso), volta para o login.
export const erroInterceptor: HttpInterceptorFn = (req, next) => {
  // inject() sempre no topo (fora do catchError), senão dá NG0203
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((erro: HttpErrorResponse) => {
      if (erro.status === 401) {
        auth.sair();
        router.navigate(['/entrar']);
      }
      // avisa e devolve: a tela também precisa saber do erro
      return throwError(() => erro);
    })
  );
};
