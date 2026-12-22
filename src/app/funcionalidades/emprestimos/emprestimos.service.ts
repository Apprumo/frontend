import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { ambiente } from '../../nucleo/ambiente';

/** Espelha `/emprestimos/` (docs/api.md). */
export type TipoEmprestimo = 'concedido' | 'tomado';
export type SituacaoEmprestimo = 'em_aberto' | 'parcial' | 'quitado' | 'finalizado';

export type ParcelaEmprestimo = {
  numero: number;
  valor_acordado: string;
  valor_pago: string;
  paga: boolean;
  paga_em: string | null;
};

export type DevolucaoEmprestimo = { id: string; valor: string; data: string };

export type Emprestimo = {
  id: string;
  tipo: TipoEmprestimo;
  amizade: string | null;
  nome_contato: string;
  valor_total: string;
  valor_devolvido: string;
  saldo_pendente: string;
  situacao: SituacaoEmprestimo;
  atrasado: boolean;
  data: string;
  data_prevista_devolucao: string | null;
  observacao: string;
  finalizado: boolean;
  parcelas: ParcelaEmprestimo[];
  devolucoes: DevolucaoEmprestimo[];
  criado_em: string;
};

export type ItemResumoEmprestimo = {
  id: string;
  nome_contato: string;
  valor_total: string;
  saldo_pendente: string;
  situacao: SituacaoEmprestimo;
  atrasado: boolean;
  data_prevista_devolucao: string | null;
};

export type ResumoEmprestimos = {
  a_receber: ItemResumoEmprestimo[];
  a_pagar: ItemResumoEmprestimo[];
};

export type PedidoEmprestimo = {
  tipo: TipoEmprestimo;
  amizade?: string;
  nome_contato?: string;
  valor_total: string;
  data: string;
  data_prevista_devolucao?: string;
  observacao?: string;
  quantidade_parcelas?: number;
};

@Injectable({ providedIn: 'root' })
export class ServicoEmprestimos {
  private readonly http = inject(HttpClient);
  private readonly url = `${ambiente.apiUrl}/emprestimos/`;

  listar() {
    return this.http.get<{ mensagem: string; emprestimos: Emprestimo[] }>(this.url);
  }

  resumo() {
    return this.http.get<{ mensagem: string } & ResumoEmprestimos>(`${this.url}resumo/`);
  }

  obter(id: string) {
    return this.http.get<Emprestimo & { mensagem: string }>(`${this.url}${id}/`);
  }

  criar(pedido: PedidoEmprestimo) {
    return this.http.post<Emprestimo & { mensagem: string }>(this.url, pedido);
  }

  excluir(id: string) {
    return this.http.delete<{ mensagem: string }>(`${this.url}${id}/`);
  }

  devolver(id: string, valor: string, data?: string) {
    const corpo: { valor: string; data?: string } = { valor };
    if (data) {
      corpo.data = data;
    }
    return this.http.post<Emprestimo & { mensagem: string }>(`${this.url}${id}/devolucoes/`, corpo);
  }

  finalizar(id: string) {
    return this.http.post<Emprestimo & { mensagem: string }>(`${this.url}${id}/finalizar/`, {});
  }
}

export const ROTULO_SITUACAO: Record<SituacaoEmprestimo, string> = {
  em_aberto: 'Em aberto',
  parcial: 'Parcialmente pago',
  quitado: 'Quitado',
  finalizado: 'Finalizado',
};

/** Classe do selo (.apprumo-selo-*) de cada situação — só estilo, mesmo valor em qualquer tela. */
export const SELO_SITUACAO: Record<SituacaoEmprestimo, string> = {
  em_aberto: 'apprumo-selo-neutro',
  parcial: 'apprumo-selo-primaria',
  quitado: 'apprumo-selo-sucesso',
  finalizado: 'apprumo-selo-neutro',
};
