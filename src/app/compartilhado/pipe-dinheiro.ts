import { Pipe } from '@angular/core';

@Pipe({ name: 'dinheiro' })
export class PipeDinheiro {
  transform(valor: string | null | undefined): string {
    if (valor == null || valor === '') {
      return '';
    }
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(Number(valor));
  }
}
