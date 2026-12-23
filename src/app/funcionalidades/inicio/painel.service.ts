import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { ambiente } from '../../nucleo/ambiente';
import { SituacaoFatura } from '../cartoes/cartoes.service';
import { SituacaoDespesa } from '../financeiro/despesas.service';
import { Fatia } from '../investimentos/investimentos.service';

/** Espelha `GET /painel/?mes=` (docs/api.md). Todos os números chegam prontos. */
export type NumerosResumo = {
  rendas: string;
  despesas: string;
  pagas: string;
  a_pagar: string;
  guardado: string;
  investido: string;
  saldo_atual: string;
  saldo_previsto: string;
  faturas: string;
  amigos: string | null;
};

export type Painel = {
  mensagem: string;
  mes: string;
  /** `vale` fica fora dos quadrinhos: é o saldo separado do vale alimentação/refeição. */
  resumo: NumerosResumo & { vale?: { rendas: string; despesas: string; saldo: string } };
  categorias: { categoria: { id: string; nome: string }; total: string; percentual: string }[];
  proximas: {
    tipo: 'despesa' | 'fatura' | 'amigo';
    id: string;
    descricao: string;
    valor: string;
    data_no_mes: string;
    situacao: SituacaoDespesa;
  }[];
  seis_meses: { mes: string; rendas: string; despesas: string; sobra: string }[];
  objetivos: {
    id: string;
    nome: string;
    tipo: string;
    status: string;
    guardado: string;
    valor_alvo: string;
    progresso: string;
  }[];
  carteira: {
    totais: { aplicado: string; atual: string; resultado: string; rentabilidade: string };
    distribuicao: { tipo: Fatia[]; ativo: Fatia[]; instituicao: Fatia[] };
  };
  faturas: {
    cartao: { id: string; nome: string };
    total: string;
    situacao: SituacaoFatura;
    data_vencimento: string;
  }[];
  amigos: {
    resumo: { te_devem: string; voce_deve: string; aguardando: string; para_responder: number };
    amigos: { id: string; nome: string; te_deve: string; voce_deve: string; aguardando: string }[];
  } | null;
};

/**
 * O cache (evitar refazer a requisição ao voltar pro Início, e invalidar
 * quando algo muda em qualquer tela) é cuidado de forma central por
 * `interceptorCacheLeitura` — não precisa de nada especial aqui.
 */
@Injectable({ providedIn: 'root' })
export class ServicoPainel {
  private readonly http = inject(HttpClient);

  obter(mes: string) {
    return this.http.get<Painel>(`${ambiente.apiUrl}/painel/`, { params: { mes } });
  }
}
