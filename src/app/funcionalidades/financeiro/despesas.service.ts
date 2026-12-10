import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

import { ambiente } from '../../nucleo/ambiente';
import {
  FormaDivisao,
  PedidoCompartilhamento,
  SituacaoParticipacao,
} from '../amigos/amigos.service';

/** Espelha `/despesas/` (docs/api.md). Valores em string decimal; situação vem da API. */
export type FormaPagamento = 'a_vista' | 'conta_a_pagar' | 'cartao' | 'parcelado' | 'vale';
export type Repeticao = 'variavel' | 'fixa';
export type SituacaoDespesa = 'paga' | 'a_pagar' | 'atrasada';

export type DespesaDoMes = {
  id: string;
  descricao: string;
  observacao: string;
  valor: string;
  categoria: { id: string; nome: string };
  forma_pagamento: FormaPagamento;
  repeticao: Repeticao;
  data: string;
  data_no_mes: string;
  situacao: SituacaoDespesa;
  encerrada_em: string | null;
  /** No parcelado, `valor` é a parcela do mês e `valor_total` o da compra. */
  valor_total: string;
  cartao: { id: string; nome: string } | null;
  parcela: { numero: number; total: number } | null;
  /** Compartilhada: `valor` é a sua parte; `valor_cheio`, o do mês antes da divisão. */
  valor_cheio: string | null;
  compartilhamento: {
    divisao: FormaDivisao;
    lancado_por: string | null;
    participantes: { nome: string; situacao: SituacaoParticipacao }[];
  } | null;
  /** Sua parte numa despesa lançada por um amigo (não abre em /despesas/:id). */
  de_amigo: boolean;
};

export type CompartilhamentoDespesa = {
  divisao: FormaDivisao;
  sua_parte: string;
  participantes: {
    amigo: { id: string; nome: string; email: string };
    valor_parte: string;
    percentual: string | null;
    situacao: SituacaoParticipacao;
    respondido_em: string | null;
  }[];
};

export type Despesa = {
  id: string;
  descricao: string;
  observacao: string;
  valor: string;
  categoria: string;
  forma_pagamento: FormaPagamento;
  repeticao: Repeticao;
  data: string;
  cartao: string | null;
  numero_parcelas: number | null;
  encerrada_em: string | null;
  criado_em: string;
  compartilhamento: CompartilhamentoDespesa | null;
};

export type PedidoDespesa = Pick<
  Despesa,
  | 'descricao'
  | 'observacao'
  | 'valor'
  | 'categoria'
  | 'forma_pagamento'
  | 'repeticao'
  | 'data'
  | 'cartao'
  | 'numero_parcelas'
> & { compartilhamento?: PedidoCompartilhamento | null };

@Injectable({ providedIn: 'root' })
export class ServicoDespesa {
  private readonly http = inject(HttpClient);
  private readonly url = `${ambiente.apiUrl}/despesas/`;

  listar(mes: string) {
    return this.http
      .get<{ mensagem: string; mes: string; despesas: DespesaDoMes[] }>(this.url, { params: { mes } })
      .pipe(map((resposta) => resposta.despesas));
  }

  obter(id: string) {
    return this.http.get<Despesa & { mensagem: string }>(`${this.url}${id}/`);
  }

  criar(pedido: PedidoDespesa) {
    return this.http.post<Despesa & { mensagem: string }>(this.url, pedido);
  }

  editar(id: string, pedido: Partial<PedidoDespesa>) {
    return this.http.patch<Despesa & { mensagem: string }>(`${this.url}${id}/`, pedido);
  }

  excluir(id: string) {
    return this.http.delete<{ mensagem: string }>(`${this.url}${id}/`);
  }

  pagar(id: string, mes: string) {
    return this.http.post<DespesaDoMes & { mensagem: string }>(`${this.url}${id}/pagar/`, { mes });
  }

  desfazerPagamento(id: string, mes: string) {
    return this.http.post<DespesaDoMes & { mensagem: string }>(
      `${this.url}${id}/desfazer-pagamento/`,
      { mes },
    );
  }

  encerrar(id: string, mes: string) {
    return this.http.post<Despesa & { mensagem: string }>(`${this.url}${id}/encerrar/`, { mes });
  }
}
