import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBanknote,
  lucideCalendar,
  lucideChartLine,
  lucideCreditCard,
  lucideHouse,
  lucideLogOut,
  lucidePiggyBank,
  lucideTags,
  lucideTarget,
  lucideUser,
  lucideWallet,
} from '@ng-icons/lucide';

export const iconesNav = provideIcons({
  lucideHouse,
  lucideWallet,
  lucideBanknote,
  lucideTags,
  lucideUser,
  lucideCreditCard,
  lucideTarget,
  lucideCalendar,
  lucidePiggyBank,
  lucideChartLine,
  lucideLogOut,
});

export { NgIcon };

export type ItemNav = {
  rotulo: string;
  icone: string;
  rota?: string;
};

export const itensNavMvp: ItemNav[] = [
  { rotulo: 'Início', rota: '/inicio', icone: 'lucideHouse' },
  { rotulo: 'Despesas', rota: '/despesas', icone: 'lucideWallet' },
  { rotulo: 'Rendas', rota: '/rendas', icone: 'lucideBanknote' },
  { rotulo: 'Categorias', rota: '/categorias', icone: 'lucideTags' },
  { rotulo: 'Conta', rota: '/conta', icone: 'lucideUser' },
];

export const itensNavFuturos: ItemNav[] = [
  { rotulo: 'Cartões', icone: 'lucideCreditCard' },
  { rotulo: 'Objetivos', icone: 'lucideTarget' },
  { rotulo: 'Planejamentos', icone: 'lucideCalendar' },
  { rotulo: 'Reservas', icone: 'lucidePiggyBank' },
  { rotulo: 'Investimentos', icone: 'lucideChartLine' },
];
