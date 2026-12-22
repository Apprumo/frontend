import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { tap } from 'rxjs';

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

@Injectable({ providedIn: 'root' })
export class ServicoPainel {
  private readonly http = inject(HttpClient);

  // Último painel recebido por mês: ao voltar pro Início a tela mostra isso na
  // hora (sem piscar o carregando) enquanto busca por trás a versão atual.
  private readonly cache = new Map<string, Painel>();

  ultimoCache(mes: string): Painel | null {
    return this.cache.get(mes) ?? null;
  }

  /** Chamado depois de qualquer alteração (despesa, parcela, importação…): o
   * próximo `obter()` não deve devolver um número que já ficou velho. */
  invalidar(): void {
    this.cache.clear();
  }

  obter(mes: string) {
    return this.http
      .get<Painel>(`${ambiente.apiUrl}/painel/`, { params: { mes } })
      .pipe(tap((painel) => this.cache.set(mes, painel)));
  }
}
