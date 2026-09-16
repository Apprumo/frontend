import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { ServicoAuth } from './servico-auth';

export const guardaVisitante: CanActivateFn = () => {
  const auth = inject(ServicoAuth);
  const router = inject(Router);
  if (auth.autenticado()) {
    return router.createUrlTree(['/inicio']);
  }
  return true;
};
