import { Routes } from '@angular/router';

import { LayoutApp } from './compartilhado/layout/layout';
import { guardaAparenciaSalva } from './funcionalidades/autenticacao/guarda-aparencia';
import { guardaAuth } from './nucleo/guarda-auth';
import { guardaVisitante } from './nucleo/guarda-visitante';

export const rotas: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  {
    path: 'boas-vindas',
    canActivate: [guardaVisitante],
    loadComponent: () =>
      import('./funcionalidades/autenticacao/pagina-boas-vindas').then((m) => m.PaginaBoasVindas),
  },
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
          import('./funcionalidades/financeiro/pagina-despesas').then((m) => m.PaginaDespesas),
      },
      {
        path: 'despesas/nova',
        loadComponent: () =>
          import('./funcionalidades/financeiro/pagina-despesa-formulario').then(
            (m) => m.PaginaDespesaFormulario,
          ),
      },
      {
        path: 'despesas/:id',
        loadComponent: () =>
          import('./funcionalidades/financeiro/pagina-despesa-formulario').then(
            (m) => m.PaginaDespesaFormulario,
          ),
      },
      {
        path: 'despesas/:id/parcelas',
        loadComponent: () =>
          import('./funcionalidades/financeiro/pagina-parcelas').then((m) => m.PaginaParcelas),
      },
      {
        path: 'rendas',
        loadComponent: () =>
          import('./funcionalidades/financeiro/pagina-rendas').then((m) => m.PaginaRendas),
      },
      {
        path: 'rendas/nova',
        loadComponent: () =>
          import('./funcionalidades/financeiro/pagina-renda-formulario').then(
            (m) => m.PaginaRendaFormulario,
          ),
      },
      {
        path: 'rendas/:id',
        loadComponent: () =>
          import('./funcionalidades/financeiro/pagina-renda-formulario').then(
            (m) => m.PaginaRendaFormulario,
          ),
      },
      {
        path: 'categorias',
        loadComponent: () =>
          import('./funcionalidades/financeiro/pagina-categorias').then((m) => m.PaginaCategorias),
      },
      {
        path: 'cartoes',
        loadComponent: () =>
          import('./funcionalidades/cartoes/pagina-cartoes').then((m) => m.PaginaCartoes),
      },
      {
        path: 'cartoes/novo',
        loadComponent: () =>
          import('./funcionalidades/cartoes/pagina-cartao-formulario').then(
            (m) => m.PaginaCartaoFormulario,
          ),
      },
      {
        path: 'cartoes/:id',
        loadComponent: () =>
          import('./funcionalidades/cartoes/pagina-cartao').then((m) => m.PaginaCartao),
      },
      {
        path: 'cartoes/:id/editar',
        loadComponent: () =>
          import('./funcionalidades/cartoes/pagina-cartao-formulario').then(
            (m) => m.PaginaCartaoFormulario,
          ),
      },
      {
        path: 'objetivos',
        loadComponent: () =>
          import('./funcionalidades/objetivos/pagina-objetivos').then((m) => m.PaginaObjetivos),
      },
      {
        path: 'objetivos/novo',
        loadComponent: () =>
          import('./funcionalidades/objetivos/pagina-objetivo-formulario').then(
            (m) => m.PaginaObjetivoFormulario,
          ),
      },
      {
        path: 'objetivos/reserva',
        loadComponent: () =>
          import('./funcionalidades/objetivos/pagina-reserva').then((m) => m.PaginaReserva),
      },
      {
        path: 'objetivos/:id',
        loadComponent: () =>
          import('./funcionalidades/objetivos/pagina-objetivo').then((m) => m.PaginaObjetivo),
      },
      {
        path: 'objetivos/:id/editar',
        loadComponent: () =>
          import('./funcionalidades/objetivos/pagina-objetivo-formulario').then(
            (m) => m.PaginaObjetivoFormulario,
          ),
      },
      {
        path: 'investimentos',
        loadComponent: () =>
          import('./funcionalidades/investimentos/pagina-investimentos').then(
            (m) => m.PaginaInvestimentos,
          ),
      },
      {
        path: 'investimentos/novo',
        loadComponent: () =>
          import('./funcionalidades/investimentos/pagina-investimento-formulario').then(
            (m) => m.PaginaInvestimentoFormulario,
          ),
      },
      {
        path: 'investimentos/:id',
        loadComponent: () =>
          import('./funcionalidades/investimentos/pagina-investimento').then(
            (m) => m.PaginaInvestimento,
          ),
      },
      {
        path: 'investimentos/:id/editar',
        loadComponent: () =>
          import('./funcionalidades/investimentos/pagina-investimento-formulario').then(
            (m) => m.PaginaInvestimentoFormulario,
          ),
      },
      {
        path: 'amigos',
        loadComponent: () =>
          import('./funcionalidades/amigos/pagina-amigos').then((m) => m.PaginaAmigos),
      },
      {
        path: 'contas',
        loadComponent: () =>
          import('./funcionalidades/contas/pagina-contas').then((m) => m.PaginaContas),
      },
      {
        path: 'contas/nova',
        loadComponent: () =>
          import('./funcionalidades/contas/pagina-conta-formulario').then((m) => m.PaginaContaFormulario),
      },
      {
        path: 'contas/:id/editar',
        loadComponent: () =>
          import('./funcionalidades/contas/pagina-conta-formulario').then((m) => m.PaginaContaFormulario),
      },
      {
        path: 'emprestimos',
        loadComponent: () =>
          import('./funcionalidades/emprestimos/pagina-emprestimos').then((m) => m.PaginaEmprestimos),
      },
      {
        path: 'emprestimos/novo',
        loadComponent: () =>
          import('./funcionalidades/emprestimos/pagina-emprestimo-formulario').then(
            (m) => m.PaginaEmprestimoFormulario,
          ),
      },
      {
        path: 'emprestimos/:id',
        loadComponent: () =>
          import('./funcionalidades/emprestimos/pagina-emprestimo-detalhe').then(
            (m) => m.PaginaEmprestimoDetalhe,
          ),
      },
      {
        path: 'importar',
        loadComponent: () =>
          import('./funcionalidades/importacoes/pagina-importar').then((m) => m.PaginaImportar),
      },
      {
        path: 'importar/revisar/:id',
        loadComponent: () =>
          import('./funcionalidades/importacoes/pagina-revisar').then((m) => m.PaginaRevisar),
      },
      {
        path: 'conta',
        loadComponent: () =>
          import('./funcionalidades/autenticacao/pagina-conta').then((m) => m.PaginaConta),
      },
      {
        path: 'conta/aparencia',
        canDeactivate: [guardaAparenciaSalva],
        loadComponent: () =>
          import('./funcionalidades/autenticacao/pagina-aparencia').then((m) => m.PaginaAparencia),
      },
    ],
  },
  { path: '**', redirectTo: 'inicio' },
];
