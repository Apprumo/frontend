import { FormaPagamento, Repeticao, SituacaoDespesa } from './despesas.service';
import { TipoRenda } from './rendas.service';

export const ROTULO_FORMA: Record<FormaPagamento, string> = {
  a_vista: 'À vista',
  conta_a_pagar: 'Conta a pagar',
  cartao: 'No cartão',
  parcelado: 'Parcelado',
  vale: 'No vale',
};

export const FORMAS_NO_CARTAO: FormaPagamento[] = ['cartao', 'parcelado'];

export const ROTULO_REPETICAO: Record<Repeticao, string> = {
  variavel: 'Só desta vez',
  fixa: 'Fixa, todo mês',
};

export const ROTULO_SITUACAO: Record<SituacaoDespesa, string> = {
  paga: 'Paga',
  a_pagar: 'A pagar',
  atrasada: 'Atrasada',
};

export const ROTULO_TIPO_RENDA: Record<TipoRenda, string> = {
  fixa: 'Fixa',
  extra: 'Extra',
};

/** Cor da etiqueta de situação: paga = sucesso, atrasada = perigo, a pagar = neutro. */
export const CLASSE_SITUACAO: Record<SituacaoDespesa, string> = {
  paga: 'apprumo-ganho',
  a_pagar: 'text-muted-foreground',
  atrasada: 'apprumo-perda',
};

export const SELO_SITUACAO: Record<SituacaoDespesa, string> = {
  paga: 'apprumo-selo-sucesso',
  a_pagar: 'apprumo-selo-neutro',
  atrasada: 'apprumo-selo-perigo',
};

/** Valor digitado (`"1.234,56"`, `"10,5"`, `"10.50"`) → string decimal da API (`"1234.56"`). */
export function valorParaApi(texto: string): string {
  const limpo = texto.trim().replace(/\s/g, '');
  if (limpo.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(limpo)) {
    // Vírgula decimal ou ponto de milhar (padrão brasileiro).
    return limpo.replace(/\./g, '').replace(',', '.');
  }
  return limpo;
}

/** Aceita `10`, `10,5`, `10.50`, `1.234,56`. A conferência de verdade é do backend. */
export const PADRAO_VALOR = /^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/;

/** `"1234.56"` → `"1234,56"` para editar no campo. */
export function valorParaCampo(valor: string): string {
  return valor.replace('.', ',');
}
