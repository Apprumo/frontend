import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { ServicoAuth } from './servico-auth';

export const guardaAuth: CanActivateFn = () => {
  const auth = inject(ServicoAuth);
  const router = inject(Router);
  if (auth.autenticado()) {
    return true;
  }
  return router.createUrlTree(['/entrar']);
};
