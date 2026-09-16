import { HttpBackend, HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';

import { ambiente } from './ambiente';
import { ServicoAuth } from './servico-auth';

const SEM_BEARER = [
  '/auth/login/',
  '/auth/cadastro/',
  '/auth/recuperacao/',
  '/auth/recuperacao/confirmar/',
  '/auth/refresh/',
  '/auth/sair/',
];

export function ehAuthPublica(url: string): boolean {
  return SEM_BEARER.some((caminho) => url.includes(caminho));
}

export const interceptorJwt: HttpInterceptorFn = (req, next) => {
  const auth = inject(ServicoAuth);
  const router = inject(Router);
  const http = new HttpClient(inject(HttpBackend));
  const token = auth.tokenAcesso();
  const requisicao = token && !ehAuthPublica(req.url) ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(requisicao).pipe(
    catchError((erro: HttpErrorResponse) => {
      if (erro.status !== 401 || ehAuthPublica(req.url)) {
        return throwError(() => erro);
      }

      const refresh = auth.tokenRefresh();
      if (!refresh) {
        auth.sair();
        void router.navigate(['/entrar']);
        return throwError(() => erro);
      }

      return http
        .post<{ access: string; refresh: string }>(`${ambiente.apiUrl}/auth/refresh/`, { refresh })
        .pipe(
          switchMap((tokens) => {
            auth.guardarSessao(tokens.access, tokens.refresh);
            return next(req.clone({ setHeaders: { Authorization: `Bearer ${tokens.access}` } }));
          }),
          catchError((erroRefresh) => {
            auth.sair();
            void router.navigate(['/entrar']);
            return throwError(() => erroRefresh);
          }),
        );
    }),
  );
};
