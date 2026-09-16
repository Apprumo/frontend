import { Routes } from '@angular/router';

import { LayoutApp } from './compartilhado/layout/layout';
import { guardaAuth } from './nucleo/guarda-auth';
import { guardaVisitante } from './nucleo/guarda-visitante';

export const rotas: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  {
    path: 'entrar',
    canActivate: [guardaVisitante],
    loadComponent: () =>
      import('./funcionalidades/autenticacao/pagina-entrar').then((m) => m.PaginaEntrar),
  },
  {
    path: 'cadastro',
    canActivate: [guardaVisitante],
    loadComponent: () =>
      import('./funcionalidades/autenticacao/pagina-cadastro').then((m) => m.PaginaCadastro),
  },
  {
    path: 'recuperar',
    canActivate: [guardaVisitante],
    loadComponent: () =>
      import('./funcionalidades/autenticacao/pagina-recuperar').then((m) => m.PaginaRecuperar),
  },
  {
    path: 'recuperar/enviado',
    canActivate: [guardaVisitante],
    loadComponent: () =>
      import('./funcionalidades/autenticacao/pagina-recuperar-enviado').then(
        (m) => m.PaginaRecuperarEnviado,
      ),
  },
  {
    path: 'recuperar/nova',
    canActivate: [guardaVisitante],
    loadComponent: () =>
      import('./funcionalidades/autenticacao/pagina-recuperar-nova').then((m) => m.PaginaRecuperarNova),
  },
  {
    path: '',
    component: LayoutApp,
    canActivate: [guardaAuth],
    children: [
      {
        path: 'inicio',
        loadComponent: () => import('./funcionalidades/inicio/pagina-inicio').then((m) => m.PaginaInicio),
      },
      {
        path: 'despesas',
        loadComponent: () =>
          import('./funcionalidades/inicio/pagina-placeholder').then((m) => m.PaginaPlaceholder),
        data: { titulo: 'Despesas' },
      },
      {
        path: 'rendas',
        loadComponent: () =>
          import('./funcionalidades/inicio/pagina-placeholder').then((m) => m.PaginaPlaceholder),
        data: { titulo: 'Rendas' },
      },
      {
        path: 'categorias',
        loadComponent: () =>
          import('./funcionalidades/inicio/pagina-placeholder').then((m) => m.PaginaPlaceholder),
        data: { titulo: 'Categorias' },
      },
      {
        path: 'conta',
        loadComponent: () =>
          import('./funcionalidades/autenticacao/pagina-conta').then((m) => m.PaginaConta),
      },
    ],
  },
  { path: '**', redirectTo: 'inicio' },
];
