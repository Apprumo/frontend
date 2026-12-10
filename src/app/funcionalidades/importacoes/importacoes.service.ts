import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { ambiente } from '../../nucleo/ambiente';
import { PedidoCompartilhamento } from '../amigos/amigos.service';

/** Espelha `/importacoes/` (docs/api.md). Classificação e totais vêm da API. */
export type TipoImportacao = 'conta' | 'fatura' | 'planilha';
export type Vira =
  | 'despesa'
  | 'despesa_vale'
  | 'renda_vale'
  | 'concilia_despesa'
  | 'renda'
  | 'concilia_renda'
  | 'pagar_fatura'
  | 'investimento'
  | 'compra'
  | 'concilia_parcela'
  | 'estorno'
  | 'pagamento_fatura'
  | 'ignorar';
export type SituacaoLinha = 'novo' | 'ja_lancado' | 'concilia' | 'paga_fatura' | 'carteira' | 'estorno' | 'fora';

export type LinhaImportada = {
  indice: number;
  data: string;
  descricao: string;
  valor: string;
  vira: Vira;
  situacao: SituacaoLinha;
  selecionada: boolean;
  categoria: string | null;
  /** Planilha: categoria escrita no arquivo que ainda não existe; é criada ao confirmar. */
  categoria_nome: string | null;
  investimento: string | null;
  compartilhamento: PedidoCompartilhamento | null;
};

export type Importacao = {
  mensagem?: string;
  id: string;
  tipo: TipoImportacao;
  conta: { id: string; nome: string } | null;
  cartao: { id: string; nome: string } | null;
  periodo_inicio: string;
  periodo_fim: string;
  formato: string;
  situacao: 'revisao' | 'confirmada';
  quantidade: number;
  criado_em: string;
  confirmada_em: string | null;
  linhas?: LinhaImportada[];
  totais?: { selecionados: number; despesas: string; entradas: string; a_receber: string };
};

export type CorrecaoLinha = Partial<
  Pick<LinhaImportada, 'data' | 'descricao' | 'valor' | 'vira' | 'categoria' | 'categoria_nome' | 'investimento' | 'selecionada' | 'compartilhamento'>
>;

@Injectable({ providedIn: 'root' })
export class ServicoImportacoes {
  private readonly http = inject(HttpClient);
  private readonly url = `${ambiente.apiUrl}/importacoes/`;

  historico() {
    return this.http.get<{ mensagem: string; importacoes: Importacao[] }>(this.url);
  }

  enviar(dados: {
    tipo: TipoImportacao;
    /** Conta ou cartão; a planilha não tem. */
    origem: string;
    /** Na planilha, vazio = todas as datas do arquivo. */
    periodoInicio: string;
    periodoFim: string;
    arquivo: File;
  }) {
    const corpo = new FormData();
    corpo.append('tipo', dados.tipo);
    if (dados.tipo !== 'planilha') {
      corpo.append(dados.tipo === 'conta' ? 'conta' : 'cartao', dados.origem);
    }
    if (dados.periodoInicio) {
      corpo.append('periodo_inicio', dados.periodoInicio);
    }
    if (dados.periodoFim) {
      corpo.append('periodo_fim', dados.periodoFim);
    }
    corpo.append('arquivo', dados.arquivo);
    return this.http.post<Importacao>(this.url, corpo);
  }

  obter(id: string) {
    return this.http.get<Importacao>(`${this.url}${id}/`);
  }

  corrigir(id: string, indice: number, correcao: CorrecaoLinha) {
    return this.http.patch<Importacao>(`${this.url}${id}/linhas/${indice}/`, correcao);
  }

  marcarTodas(id: string, selecionada: boolean) {
    return this.http.post<Importacao>(`${this.url}${id}/marcar/`, { selecionada });
  }

  confirmar(id: string) {
    return this.http.post<{ mensagem: string; quantidade: number; compartilhadas: number }>(
      `${this.url}${id}/confirmar/`,
      {},
    );
  }

  descartar(id: string) {
    return this.http.delete<{ mensagem: string }>(`${this.url}${id}/`);
  }
}

export const ROTULO_VIRA: Record<Vira, string> = {
  despesa: 'Despesa à vista',
  despesa_vale: 'Despesa no vale',
  renda_vale: 'Renda no vale',
  concilia_despesa: 'Paga a conta lançada',
  renda: 'Renda extra',
  concilia_renda: 'Renda já lançada',
  pagar_fatura: 'Paga a fatura',
  investimento: 'Aporte na carteira',
  compra: 'Compra no cartão',
  concilia_parcela: 'Parcela já lançada',
  estorno: 'Estorno (abate a fatura)',
  pagamento_fatura: 'Pagamento da fatura anterior',
  ignorar: 'Não importar',
};

export const ROTULO_SITUACAO_LINHA: Record<SituacaoLinha, string> = {
  novo: 'Novo',
  ja_lancado: 'Já lançado',
  concilia: 'Já lançado · concilia',
  paga_fatura: 'Paga a fatura',
  carteira: 'Vai para a carteira',
  estorno: 'Estorno',
  fora: 'Fora da importação',
};

/** O que dá para escolher no "Corrigir" (a API recusa o resto). */
export const OPCOES_VIRA: Record<TipoImportacao, Vira[]> = {
  conta: ['despesa', 'renda', 'investimento', 'ignorar'],
  fatura: ['compra', 'estorno', 'pagamento_fatura', 'ignorar'],
  planilha: ['despesa', 'despesa_vale', 'renda', 'renda_vale', 'ignorar'],
};
