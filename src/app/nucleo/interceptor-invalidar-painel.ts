import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';

import { ServicoPreferencias } from '../funcionalidades/autenticacao/preferencias.service';
import { ServicoPainel } from '../funcionalidades/inicio/painel.service';

/**
 * O Início mostra o painel em cache na hora, pra não piscar o carregando a
 * cada troca de tela (painel.service.ts). Mas isso só pode valer enquanto
 * nada mudou: qualquer requisição que não seja GET (criar/editar/pagar/
 * confirmar despesa, parcela, importação, cartão, objetivo…) limpa esse
 * cache, em qualquer tela, sem precisar lembrar de fazer isso a cada feature
 * nova — assim o Início sempre busca o painel atualizado de novo.
 */
export const interceptorInvalidarPainel: HttpInterceptorFn = (req, next) => {
  if (req.method === 'GET') {
    return next(req);
  }
  const painel = inject(ServicoPainel);
  const preferencias = inject(ServicoPreferencias);
  return next(req).pipe(
    tap({
      next: () => {
        painel.invalidar();
        preferencias.invalidar();
      },
    }),
  );
};
