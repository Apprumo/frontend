import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { ambiente } from '../../nucleo/ambiente';

/** Espelha `/objetivos/` (docs/api.md). Guardado, média, progresso e previsão vêm da API. */
export type TipoObjetivo = 'objetivo' | 'reserva_emergencia';
export type ModeloReserva = '3' | '6' | '12' | 'personalizado';
export type StatusObjetivo = 'ativo' | 'pausado' | 'concluido';
export type SituacaoConfirmacao = 'pendente' | 'confirmado' | 'outro_valor' | 'nao_enviado';

export type Objetivo = {
  id: string;
  nome: string;
  tipo: TipoObjetivo;
  descricao: string;
  valor_alvo: string;
  data_alvo: string | null;
  modelo_reserva: ModeloReserva | null;
  meses_reserva: number | null;
  valor_fixo_reserva: string | null;
  status: StatusObjetivo;
  guardado: string;
  falta: string;
  progresso: string;
  media_mensal: string | null;
  meses_restantes: number | null;
  valor_planejado_mes: string | null;
  previsao_conclusao: string | null;
  criado_em: string;
};

export type Movimentacao = {
  id: string;
  tipo: 'aporte' | 'resgate';
  valor: string;
  data: string;
  origem: 'manual' | 'guardar_todo_mes' | 'exclusao' | 'saldo_inicial' | 'importacao';
};

export type ObjetivoComHistorico = Objetivo & { mensagem: string; historico: Movimentacao[] };

export type PedidoObjetivo = {
  tipo?: TipoObjetivo;
  nome?: string;
  valor_alvo?: string | null;
  data_alvo?: string | null;
  modelo_reserva?: ModeloReserva | null;
  meses_reserva?: number | null;
  valor_fixo_reserva?: string | null;
  descricao?: string;
  status?: 'ativo' | 'pausado';
  /** Só na criação: quanto já estava guardado antes do app. Não sai do saldo do mês. */
  ja_guardado?: string;
};

export type Simulacao = {
  mensagem: string;
  renda: string;
  sobra_do_mes: string;
  total: string;
  passa_da_sobra: boolean;
  itens: {
    objetivo: { id: string; nome: string };
    percentual: string;
    valor_mes: string;
    termina_em: string | null;
    no_prazo: boolean | null;
  }[];
};

export type PlanoGuardar = {
  mensagem: string;
  dia_lembrete: number;
  itens: { objetivo: { id: string; nome: string }; valor_planejado: string }[];
};

export type ConfirmacoesDoMes = {
  mensagem: string;
  mes: string;
  data_lembrete: string;
  confirmacoes: {
    objetivo: { id: string; nome: string };
    valor_planejado: string;
    situacao: SituacaoConfirmacao;
    valor_enviado: string | null;
  }[];
};

@Injectable({ providedIn: 'root' })
export class ServicoObjetivo {
  private readonly http = inject(HttpClient);
  private readonly url = `${ambiente.apiUrl}/objetivos/`;

  listar() {
    return this.http.get<{ mensagem: string; gastos_fixos_atuais: string; objetivos: Objetivo[] }>(
      this.url,
    );
  }

  obter(id: string) {
    return this.http.get<ObjetivoComHistorico>(`${this.url}${id}/`);
  }

  criar(pedido: PedidoObjetivo) {
    return this.http.post<Objetivo & { mensagem: string }>(this.url, pedido);
  }

  editar(id: string, pedido: PedidoObjetivo) {
    return this.http.patch<ObjetivoComHistorico>(`${this.url}${id}/`, pedido);
  }

  excluir(id: string) {
    return this.http.delete<{ mensagem: string }>(`${this.url}${id}/`);
  }

  /** `tiraDoSaldo = false`: dinheiro que já estava guardado antes; não sai do saldo do mês. */
  aportar(id: string, valor: string, tiraDoSaldo = true) {
    const corpo = tiraDoSaldo ? { valor } : { valor, tira_do_saldo: false };
    return this.http.post<ObjetivoComHistorico>(`${this.url}${id}/aportes/`, corpo);
  }

  resgatar(id: string, valor: string) {
    return this.http.post<ObjetivoComHistorico>(`${this.url}${id}/resgates/`, { valor });
  }

  previaMedia(valorAlvo: string, dataAlvo: string) {
    return this.http.get<{ mensagem: string; media_mensal: string | null; meses_restantes: number | null }>(
      `${this.url}media/`,
      { params: { valor_alvo: valorAlvo, data_alvo: dataAlvo } },
    );
  }

  alvoReserva(modelo: ModeloReserva, meses?: number | null, valorFixo?: string | null) {
    const params: Record<string, string> = { modelo };
    if (meses) {
      params['meses'] = String(meses);
    }
    if (valorFixo) {
      params['valor_fixo'] = valorFixo;
    }
    return this.http.get<{
      mensagem: string;
      gastos_fixos_atuais: string;
      valor_alvo: string;
      ja_existe: boolean;
    }>(`${this.url}reserva/alvo/`, { params });
  }

  simular(itens: { objetivo: string; percentual: string }[], renda?: string | null) {
    return this.http.post<Simulacao>(`${this.url}simular/`, renda ? { renda, itens } : { itens });
  }

  plano() {
    return this.http.get<PlanoGuardar>(`${this.url}guardar-todo-mes/`);
  }

  salvarPlano(
    diaLembrete: number | null,
    itens: { objetivo: string; valor_planejado: string }[] | null,
  ) {
    const corpo: Record<string, unknown> = {};
    if (diaLembrete) {
      corpo['dia_lembrete'] = diaLembrete;
    }
    if (itens) {
      corpo['itens'] = itens;
    }
    return this.http.patch<PlanoGuardar>(`${this.url}guardar-todo-mes/`, corpo);
  }

  confirmacoes(mes: string) {
    return this.http.get<ConfirmacoesDoMes>(`${this.url}guardar-todo-mes/confirmacoes/`, {
      params: { mes },
    });
  }

  confirmar(
    objetivo: string,
    mes: string,
    situacao: Exclude<SituacaoConfirmacao, 'pendente'>,
    valorEnviado?: string,
  ) {
    return this.http.post<ConfirmacoesDoMes>(`${this.url}guardar-todo-mes/confirmacoes/`, {
      objetivo,
      mes,
      situacao,
      ...(valorEnviado ? { valor_enviado: valorEnviado } : {}),
    });
  }
}
