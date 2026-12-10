import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { ambiente } from '../../nucleo/ambiente';

/** Espelha `/contas-bancarias/` e `/importacoes/bancos/` (docs/api.md). */
export type TipoConta = 'corrente' | 'digital' | 'poupanca';
export type Formatos = { ofx: boolean; csv: boolean; pdf_conta: boolean; pdf_fatura: boolean };

export type ContaBancaria = {
  id: string;
  banco: string;
  nome_banco: string;
  tipo: TipoConta;
  apelido: string;
  formatos: Formatos;
  ultima_importacao: {
    periodo_inicio: string;
    periodo_fim: string;
    confirmada_em: string;
    quantidade: number;
  } | null;
  importacoes: number;
  falta_importar_mes: boolean;
  criado_em: string;
};

export type Banco = { id: string; nome: string; formatos: Formatos };
export type PedidoConta = { banco: string; tipo: TipoConta; apelido: string };

@Injectable({ providedIn: 'root' })
export class ServicoContas {
  private readonly http = inject(HttpClient);
  private readonly url = `${ambiente.apiUrl}/contas-bancarias/`;

  listar() {
    return this.http.get<{ mensagem: string; contas: ContaBancaria[] }>(this.url);
  }

  obter(id: string) {
    return this.http.get<ContaBancaria & { mensagem: string }>(`${this.url}${id}/`);
  }

  criar(pedido: PedidoConta) {
    return this.http.post<ContaBancaria & { mensagem: string }>(this.url, pedido);
  }

  editar(id: string, pedido: Partial<PedidoConta>) {
    return this.http.patch<ContaBancaria & { mensagem: string }>(`${this.url}${id}/`, pedido);
  }

  excluir(id: string) {
    return this.http.delete<{ mensagem: string }>(`${this.url}${id}/`);
  }

  bancos() {
    return this.http.get<{ mensagem: string; bancos: Banco[] }>(
      `${ambiente.apiUrl}/importacoes/bancos/`,
    );
  }
}

export const ROTULO_TIPO_CONTA: Record<TipoConta, string> = {
  corrente: 'Conta corrente',
  digital: 'Conta digital',
  poupanca: 'Poupança',
};

export function textoFormatos(f: Formatos): string {
  const lista = ['OFX', 'CSV'];
  if (f.pdf_conta) {
    lista.push('PDF');
  }
  return lista.join(', ');
}
