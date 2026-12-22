import { SituacaoFatura } from './cartoes.service';

export const ROTULO_SITUACAO_FATURA: Record<SituacaoFatura, string> = {
  aberta: 'Aberta',
  fechada_a_pagar: 'Fechada · a pagar',
  paga: 'Paga',
  atrasada: 'Atrasada',
};

export const CLASSE_SITUACAO_FATURA: Record<SituacaoFatura, string> = {
  aberta: 'text-muted-foreground',
  fechada_a_pagar: 'text-foreground',
  paga: 'apprumo-ganho',
  atrasada: 'apprumo-perda',
};

export const SELO_SITUACAO_FATURA: Record<SituacaoFatura, string> = {
  aberta: 'apprumo-selo-neutro',
  fechada_a_pagar: 'apprumo-selo-primaria',
  paga: 'apprumo-selo-sucesso',
  atrasada: 'apprumo-selo-perigo',
};
