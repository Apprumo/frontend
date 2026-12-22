import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBanknote,
  lucideBell,
  lucideCalendar,
  lucideChartLine,
  lucideCreditCard,
  lucideHandCoins,
  lucideHouse,
  lucideLandmark,
  lucideLogOut,
  lucideMenu,
  lucidePalette,
  lucidePiggyBank,
  lucidePlus,
  lucideTags,
  lucideTarget,
  lucideUpload,
  lucideUser,
  lucideUsers,
  lucideWallet,
  lucideX,
} from '@ng-icons/lucide';

export const iconesNav = provideIcons({
  lucideHouse,
  lucideLandmark,
  lucideUpload,
  lucideWallet,
  lucideBanknote,
  lucideTags,
  lucideUser,
  lucideUsers,
  lucideCreditCard,
  lucideHandCoins,
  lucideTarget,
  lucideCalendar,
  lucidePiggyBank,
  lucideChartLine,
  lucideLogOut,
  lucideMenu,
  lucidePalette,
  lucidePlus,
  lucideX,
  lucideBell,
});

export { NgIcon };

export type ItemNav = {
  rotulo: string;
  icone: string;
  rota?: string;
};

/** Módulos do menu (☰ no celular, barra lateral no computador). */
export const itensNavMvp: ItemNav[] = [
  { rotulo: 'Início', rota: '/inicio', icone: 'lucideHouse' },
  { rotulo: 'Despesas', rota: '/despesas', icone: 'lucideWallet' },
  { rotulo: 'Rendas', rota: '/rendas', icone: 'lucideBanknote' },
  { rotulo: 'Categorias', rota: '/categorias', icone: 'lucideTags' },
  { rotulo: 'Cartões', rota: '/cartoes', icone: 'lucideCreditCard' },
  { rotulo: 'Objetivos', rota: '/objetivos', icone: 'lucideTarget' },
  { rotulo: 'Investimentos', rota: '/investimentos', icone: 'lucideChartLine' },
  { rotulo: 'Amigos', rota: '/amigos', icone: 'lucideUsers' },
  { rotulo: 'Contas bancárias', rota: '/contas', icone: 'lucideLandmark' },
  { rotulo: 'Empréstimos', rota: '/emprestimos', icone: 'lucideHandCoins' },
  // Renomeado de "Importar extrato": a tela também importa fatura e planilha.
  { rotulo: 'Importar movimentações', rota: '/importar', icone: 'lucideUpload' },
];

/** Módulos que ainda não existem (nenhum depois da Fase 5). */
export const itensNavFuturos: ItemNav[] = [];

/** Abas de baixo no celular. O botão do meio (+) abre a folha de "novo". */
export const abasCelular: ItemNav[] = [
  { rotulo: 'Início', rota: '/inicio', icone: 'lucideHouse' },
  { rotulo: 'Despesas', rota: '/despesas', icone: 'lucideWallet' },
  { rotulo: 'Cartões', rota: '/cartoes', icone: 'lucideCreditCard' },
  { rotulo: 'Objetivos', rota: '/objetivos', icone: 'lucideTarget' },
];

/** Atalhos da folha "+". */
export const atalhosNovo: (ItemNav & { descricao: string; parametros?: Record<string, string> })[] = [
  {
    rotulo: 'Nova despesa',
    descricao: 'À vista ou conta a pagar',
    rota: '/despesas/nova',
    icone: 'lucideWallet',
  },
  {
    rotulo: 'Nova renda',
    descricao: 'Fixa ou extra',
    rota: '/rendas/nova',
    icone: 'lucideBanknote',
  },
  {
    rotulo: 'Nova categoria',
    descricao: 'Para classificar despesas',
    rota: '/categorias',
    icone: 'lucideTags',
    parametros: { nova: '1' },
  },
  {
    rotulo: 'Novo objetivo',
    descricao: 'Algo para juntar dinheiro',
    rota: '/objetivos/novo',
    icone: 'lucideTarget',
  },
  {
    rotulo: 'Novo investimento',
    descricao: 'Um ativo da sua carteira',
    rota: '/investimentos/novo',
    icone: 'lucideChartLine',
  },
  {
    rotulo: 'Importar movimentações',
    descricao: 'Extrato, fatura ou planilha',
    rota: '/importar',
    icone: 'lucideUpload',
  },
];
