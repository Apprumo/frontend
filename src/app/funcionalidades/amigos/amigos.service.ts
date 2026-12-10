import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { ambiente } from '../../nucleo/ambiente';

/** Espelha `/amigos/`, `/compartilhadas/` e a simulação de divisão (docs/api.md). */
export type FormaDivisao = 'igual' | 'renda' | 'valor' | 'amigo';
export type SituacaoParticipacao = 'aguardando' | 'reconhecida' | 'nao_reconhecida' | 'cancelada';

export type Amigo = {
  id: string;
  nome: string;
  email: string;
  te_deve: string;
  voce_deve: string;
  aguardando: string;
};

export type ListaAmigos = {
  mensagem: string;
  resumo: { te_devem: string; voce_deve: string; aguardando: string; para_responder: number };
  amigos: Amigo[];
  convites_enviados: { id: string; email: string; criado_em: string }[];
  convites_recebidos: { id: string; nome: string; email: string; criado_em: string }[];
};

export type DespesasComAmigo = {
  mensagem: string;
  amigo: { id: string; nome: string; email: string };
  te_deve: string;
  voce_deve: string;
  aguardando: string;
  despesas: {
    id: string;
    quem_lancou: 'voce' | 'amigo';
    descricao: string;
    data: string;
    valor_total: string;
    parte: string;
    divisao: FormaDivisao;
    situacao: SituacaoParticipacao;
    devido: string;
  }[];
  acertos: { id: string; valor: string; data: string; quem_recebeu: 'voce' | 'amigo' }[];
};

export type PedidoRecebido = {
  id: string;
  de: { nome: string; email: string };
  despesa: {
    descricao: string;
    data: string;
    valor: string;
    forma_pagamento: string;
    repeticao: string;
    numero_parcelas: number | null;
  };
  divisao: FormaDivisao;
  sua_parte: string;
  percentual: string | null;
  categoria_sugerida: { id: string; nome: string } | null;
  lembrete_enviado_em: string | null;
};

export type PedidoEnviado = {
  id: string;
  para: { nome: string; email: string };
  despesa: { id: string; descricao: string; data: string; valor: string };
  parte: string;
  lembrete_enviado_em: string | null;
};

/** O que vai no body da despesa (e da linha importada). `amigos` = ids de `GET /amigos/`. */
export type PedidoCompartilhamento = {
  divisao: FormaDivisao;
  amigos: string[];
  partes?: Record<string, string>;
};

export type SimulacaoDivisao = {
  mensagem: string;
  sua_parte: string;
  partes: { amigo: { id: string; nome: string }; valor: string; percentual: string | null }[];
};

@Injectable({ providedIn: 'root' })
export class ServicoAmigos {
  private readonly http = inject(HttpClient);
  private readonly url = `${ambiente.apiUrl}/amigos/`;
  private readonly urlCompartilhadas = `${ambiente.apiUrl}/compartilhadas/`;

  listar() {
    return this.http.get<ListaAmigos>(this.url);
  }

  convidar(email: string) {
    return this.http.post<{ mensagem: string }>(`${this.url}convites/`, { email });
  }

  responderConvite(id: string, acao: 'aceitar' | 'recusar' | 'cancelar') {
    return this.http.post<{ mensagem: string }>(`${this.url}convites/${id}/${acao}/`, {});
  }

  remover(id: string) {
    return this.http.post<{ mensagem: string }>(`${this.url}${id}/remover/`, {});
  }

  despesasCom(id: string) {
    return this.http.get<DespesasComAmigo>(`${this.url}${id}/despesas/`);
  }

  acertar(id: string, valor: string, data?: string) {
    return this.http.post<DespesasComAmigo>(`${this.url}${id}/acertos/`, {
      valor,
      ...(data ? { data } : {}),
    });
  }

  recebidas() {
    return this.http.get<{ mensagem: string; pedidos: PedidoRecebido[] }>(
      `${this.urlCompartilhadas}recebidas/`,
    );
  }

  enviadas() {
    return this.http.get<{ mensagem: string; pedidos: PedidoEnviado[] }>(
      `${this.urlCompartilhadas}enviadas/`,
    );
  }

  reconhecer(id: string, categoria: string) {
    return this.http.post<{ mensagem: string }>(`${this.urlCompartilhadas}${id}/reconhecer/`, {
      categoria,
    });
  }

  naoReconhecer(id: string) {
    return this.http.post<{ mensagem: string }>(
      `${this.urlCompartilhadas}${id}/nao-reconhecer/`,
      {},
    );
  }

  lembrar(id: string) {
    return this.http.post<{ mensagem: string }>(`${this.urlCompartilhadas}${id}/lembrar/`, {});
  }

  simular(valor: string, data: string, formaPagamento: string, pedido: PedidoCompartilhamento) {
    return this.http.post<SimulacaoDivisao>(`${ambiente.apiUrl}/despesas/simular-divisao/`, {
      valor,
      data,
      forma_pagamento: formaPagamento,
      ...pedido,
    });
  }
}
