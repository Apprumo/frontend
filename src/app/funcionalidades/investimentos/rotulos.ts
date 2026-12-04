import { TipoAtivo, TipoMovimentacaoAtivo } from './investimentos.service';

export const TIPOS_ATIVO: { id: TipoAtivo; rotulo: string }[] = [
  { id: 'renda_fixa', rotulo: 'Renda fixa' },
  { id: 'tesouro', rotulo: 'Tesouro Direto' },
  { id: 'acao', rotulo: 'Ações' },
  { id: 'fii', rotulo: 'Fundos imobiliários' },
  { id: 'fundo', rotulo: 'Fundos' },
  { id: 'cripto', rotulo: 'Cripto' },
  { id: 'outro', rotulo: 'Outros' },
];

export const ROTULO_TIPO_ATIVO = Object.fromEntries(
  TIPOS_ATIVO.map((t) => [t.id, t.rotulo]),
) as Record<TipoAtivo, string>;

export const ROTULO_MOVIMENTACAO: Record<TipoMovimentacaoAtivo, string> = {
  aporte: 'Aporte',
  resgate: 'Resgate',
  atualizacao_valor: 'Atualização de valor',
};

/** Ganho é sempre verde e perda sempre vermelha (§12.7), em qualquer paleta. */
export function classeResultado(valor: string): string {
  const numero = Number(valor);
  if (numero > 0) {
    return 'apprumo-ganho';
  }
  return numero < 0 ? 'apprumo-perda' : '';
}
