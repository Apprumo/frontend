import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { ambiente } from '../../nucleo/ambiente';

/** Espelha `/investimentos/` (docs/api.md). Resultado, rentabilidade e distribuição vêm da API. */
export type TipoAtivo = 'renda_fixa' | 'acao' | 'fii' | 'tesouro' | 'cripto' | 'fundo' | 'outro';
export type StatusAtivo = 'ativo' | 'encerrado';
export type TipoMovimentacaoAtivo = 'aporte' | 'resgate' | 'atualizacao_valor';

export type Ativo = {
  id: string;
  nome: string;
  tipo: TipoAtivo;
  instituicao: string;
  valor_aplicado: string;
  valor_atual: string;
  resultado: string;
  rentabilidade: string;
  quantidade: string | null;
  data_aplicacao_inicial: string | null;
  observacao: string;
  status: StatusAtivo;
  criado_em: string;
};

export type MovimentacaoAtivo = {
  id: string;
  tipo: TipoMovimentacaoAtivo;
  valor: string;
  data: string;
  tira_do_saldo: boolean;
};

export type AtivoComHistorico = Ativo & { mensagem: string; historico: MovimentacaoAtivo[] };

export type PedidoAtivo = {
  nome?: string;
  tipo?: TipoAtivo;
  instituicao?: string;
  valor_aplicado?: string;
  valor_atual?: string;
  quantidade?: string | null;
  data_aplicacao_inicial?: string | null;
  observacao?: string;
  tira_do_saldo?: boolean;
};

export type Fatia = { chave: string; nome: string; valor: string; percentual: string };

export type Demonstrativo = {
  mensagem: string;
  ativos: Ativo[];
  totais: { aplicado: string; atual: string; resultado: string; rentabilidade: string };
  distribuicao: { tipo: Fatia[]; ativo: Fatia[]; instituicao: Fatia[] };
};

@Injectable({ providedIn: 'root' })
export class ServicoInvestimento {
  private readonly http = inject(HttpClient);
  private readonly url = `${ambiente.apiUrl}/investimentos/`;

  listar(status: StatusAtivo | 'todos' = 'ativo') {
    return this.http.get<{ mensagem: string; investimentos: Ativo[] }>(this.url, {
      params: { status },
    });
  }

  demonstrativo() {
    return this.http.get<Demonstrativo>(`${this.url}demonstrativo/`);
  }

  obter(id: string) {
    return this.http.get<AtivoComHistorico>(`${this.url}${id}/`);
  }

  criar(pedido: PedidoAtivo) {
    return this.http.post<AtivoComHistorico>(this.url, pedido);
  }

  editar(id: string, pedido: PedidoAtivo) {
    return this.http.patch<AtivoComHistorico>(`${this.url}${id}/`, pedido);
  }

  excluir(id: string) {
    return this.http.delete<{ mensagem: string }>(`${this.url}${id}/`);
  }

  aportar(id: string, valor: string, tiraDoSaldo: boolean, data?: string) {
    return this.http.post<AtivoComHistorico>(`${this.url}${id}/aportes/`, {
      valor,
      tira_do_saldo: tiraDoSaldo,
      ...(data ? { data } : {}),
    });
  }

  resgatar(id: string, valor: string, data?: string) {
    return this.http.post<AtivoComHistorico>(`${this.url}${id}/resgates/`, {
      valor,
      ...(data ? { data } : {}),
    });
  }

  atualizar(id: string, valorAtual: string, data?: string) {
    return this.http.post<AtivoComHistorico>(`${this.url}${id}/atualizacoes/`, {
      valor_atual: valorAtual,
      ...(data ? { data } : {}),
    });
  }

  encerrar(id: string) {
    return this.http.post<AtivoComHistorico>(`${this.url}${id}/encerrar/`, {});
  }
}
