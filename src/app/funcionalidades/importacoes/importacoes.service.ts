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
  | 'aporte_objetivo'
  | 'resgate_objetivo'
  | 'compra'
  | 'concilia_parcela'
  | 'estorno'
  | 'pagamento_fatura'
  | 'ignorar';
export type SituacaoLinha =
  | 'novo'
  | 'ja_lancado'
  | 'concilia'
  | 'paga_fatura'
  | 'carteira'
  | 'objetivo'
  | 'estorno'
  | 'fora';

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
  /** Caixinha (objetivo) de um aporte/resgate de RDB identificado no extrato. */
  objetivo: string | null;
  compartilhamento: PedidoCompartilhamento | null;
  /** Nome curto para a tabela (ex.: Pix). Nulo = usa a descrição completa. */
  nome: string | null;
  /** Compra parcelada identificada na fatura ou na planilha, ainda não lançada. */
  parcela: { numero: number; total: number } | null;
  /** Cartão escolhido ao corrigir uma linha da planilha para "Compra no cartão". */
  cartao: string | null;
  /** Quantidade de parcelas ao corrigir uma compra para parcelada. */
  numero_parcelas: number | null;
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
  Pick<
    LinhaImportada,
    | 'data'
    | 'descricao'
    | 'valor'
    | 'vira'
    | 'categoria'
    | 'categoria_nome'
    | 'investimento'
    | 'objetivo'
    | 'cartao'
    | 'numero_parcelas'
    | 'selecionada'
    | 'compartilhamento'
  >
>;

/** Como ler um bloco de linhas da aba (backend: `services/mapeamento.py`). Colunas em letra. */
export type TipoBloco = 'saida' | 'entrada' | 'sinal' | 'coluna' | 'colunas_separadas';
export type DataBloco = 'coluna' | 'aba' | 'fixa';

export type BlocoPlanilha = {
  linha_cabecalho: number;
  coluna_descricao: string;
  tipo: TipoBloco;
  coluna_valor: string | null;
  coluna_entrada: string | null;
  coluna_saida: string | null;
  coluna_tipo: string | null;
  data: DataBloco;
  coluna_data: string | null;
  mes_fixo: string | null;
  coluna_categoria: string | null;
  coluna_forma: string | null;
  coluna_parcela: string | null;
  parar_em: string;
  marcar: boolean;
  so_abas_parecidas: boolean;
  /** Preenchido pela API a partir da aba de exemplo. */
  cabecalhos?: Record<string, string>;
};

export type MapeamentoPlanilha = {
  aba_exemplo: string;
  ignorar_abas: string[];
  ano: number | null;
  blocos: BlocoPlanilha[];
};

export type ModeloPlanilha = {
  id: string;
  nome: string;
  mapeamento: MapeamentoPlanilha;
  criado_em: string;
  atualizado_em: string | null;
};

export type ResultadoPlanilha = {
  quantidade: number;
  marcadas: number;
  exemplos: {
    aba: string | null;
    data: string;
    descricao: string;
    valor: string;
    entrada: boolean;
    marcar: boolean;
  }[];
};

/** `usando`: como o arquivo seria lido — sozinho, por um modelo salvo ou pelo ajuste enviado. */
export type PreviaPlanilha = {
  mensagem: string;
  abas: { nome: string; mes: number | null; total_linhas: number; linhas: string[][] }[];
  ano: number | null;
  sugestao: MapeamentoPlanilha;
  modelo: ModeloPlanilha | null;
  automatico: { quantidade: number; marcadas: number };
  usando: 'automatico' | 'modelo' | 'ajuste';
  mapeamento: MapeamentoPlanilha | null;
  resultado: ResultadoPlanilha;
};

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
    /** Só na planilha: como ler e, se quiser, salvar como modelo. */
    mapeamento?: MapeamentoPlanilha | null;
    nomeModelo?: string;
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
    if (dados.mapeamento) {
      corpo.append('mapeamento', JSON.stringify(dados.mapeamento));
      if (dados.nomeModelo) {
        corpo.append('salvar_modelo', 'true');
        corpo.append('nome_modelo', dados.nomeModelo);
      }
    }
    return this.http.post<Importacao>(this.url, corpo);
  }

  /** Abas, sugestão de colunas e quantos lançamentos saem. Não salva nada. */
  previaPlanilha(arquivo: File, mapeamento?: MapeamentoPlanilha | null, semModelo = false) {
    const corpo = new FormData();
    corpo.append('arquivo', arquivo);
    if (semModelo) {
      corpo.append('sem_modelo', 'true');
    }
    if (mapeamento) {
      corpo.append('mapeamento', JSON.stringify(mapeamento));
    }
    return this.http.post<PreviaPlanilha>(`${this.url}previa-planilha/`, corpo);
  }

  modelos() {
    return this.http.get<{ mensagem: string; modelos: ModeloPlanilha[] }>(`${this.url}modelos/`);
  }

  excluirModelo(id: string) {
    return this.http.delete<{ mensagem: string }>(`${this.url}modelos/${id}/`);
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
  // Renomeado de "Renda extra": nem toda entrada aqui é trabalho ou serviço prestado.
  renda: 'Outras entradas',
  concilia_renda: 'Renda já lançada',
  pagar_fatura: 'Paga a fatura',
  investimento: 'Aporte na carteira',
  aporte_objetivo: 'Aporte na caixinha (RDB)',
  resgate_objetivo: 'Resgate da caixinha (RDB)',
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
  objetivo: 'Vai para a caixinha',
  estorno: 'Estorno',
  fora: 'Fora da importação',
};

/** O que dá para escolher no "Corrigir" (a API recusa o resto). */
export const OPCOES_VIRA: Record<TipoImportacao, Vira[]> = {
  conta: ['despesa', 'renda', 'investimento', 'aporte_objetivo', 'resgate_objetivo', 'ignorar'],
  fatura: ['compra', 'estorno', 'pagamento_fatura', 'ignorar'],
  planilha: ['despesa', 'despesa_vale', 'renda', 'renda_vale', 'compra', 'ignorar'],
};
