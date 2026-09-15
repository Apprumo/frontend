import { Routes } from '@angular/router';

export const rotas: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'entrar' },
  {
    path: 'entrar',
    loadComponent: () =>
      import('./funcionalidades/autenticacao/pagina-entrar').then((m) => m.PaginaEntrar),
  },
  { path: '**', redirectTo: 'entrar' },
];
