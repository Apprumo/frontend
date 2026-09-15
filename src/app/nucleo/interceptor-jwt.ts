import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { ServicoAuth } from './servico-auth';

export const interceptorJwt: HttpInterceptorFn = (req, next) => {
  const auth = inject(ServicoAuth);
  const router = inject(Router);
  const token = auth.tokenAcesso();
  const requisicao = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(requisicao).pipe(
    catchError((erro: HttpErrorResponse) => {
      if (erro.status === 401) {
        auth.sair();
        void router.navigate(['/entrar']);
      }
      return throwError(() => erro);
    }),
  );
};
