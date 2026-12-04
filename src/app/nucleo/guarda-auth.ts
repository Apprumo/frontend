import { DOCUMENT, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { ServicoAuth } from './servico-auth';

/** Mesma largura em que a casca vira celular (barra lateral do Spartan: 768px). */
const CELULAR = '(max-width: 767px)';

export const guardaAuth: CanActivateFn = () => {
  const auth = inject(ServicoAuth);
  const router = inject(Router);
  if (auth.autenticado()) {
    return true;
  }
  // No celular, quem não entrou vê primeiro a tela de boas-vindas (entrar ou criar conta).
  const janela = inject(DOCUMENT).defaultView;
  const celular = janela?.matchMedia?.(CELULAR)?.matches ?? false;
  return router.createUrlTree([celular ? '/boas-vindas' : '/entrar']);
};
