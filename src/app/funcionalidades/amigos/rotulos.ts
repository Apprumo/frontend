import { FormaDivisao, SituacaoParticipacao } from './amigos.service';

export const ROTULO_DIVISAO: Record<FormaDivisao, string> = {
  igual: 'meio a meio',
  renda: '% da renda',
  valor: 'valor de cada um',
  amigo: 'compra do amigo',
};

export const OPCOES_DIVISAO: { id: FormaDivisao; rotulo: string; soCartao?: boolean }[] = [
  { id: 'igual', rotulo: 'Partes iguais' },
  { id: 'renda', rotulo: '% da renda' },
  { id: 'valor', rotulo: 'Valor de cada um' },
  { id: 'amigo', rotulo: 'Compra do amigo', soCartao: true },
];

export const ROTULO_PARTICIPACAO: Record<SituacaoParticipacao, string> = {
  aguardando: 'aguardando',
  reconhecida: 'reconheceu',
  nao_reconhecida: 'não reconheceu',
  cancelada: 'cancelada',
};

/** "Com Ana Lima · meio a meio · Ana reconheceu" (etiqueta da lista de despesas). */
export function etiquetaCompartilhamento(c: {
  divisao: FormaDivisao;
  lancado_por: string | null;
  participantes: { nome: string; situacao: SituacaoParticipacao }[];
}): string {
  if (c.lancado_por) {
    return c.divisao === 'amigo'
      ? `Sua compra no cartão de ${c.lancado_por}`
      : `Lançada por ${c.lancado_por} · ${ROTULO_DIVISAO[c.divisao]}`;
  }
  const nomes = c.participantes.map((p) => p.nome.split(' ')[0]);
  const todos = c.participantes.every((p) => p.situacao === 'reconhecida');
  const situacao = todos
    ? `${nomes.join(' e ')} ${nomes.length > 1 ? 'reconheceram' : 'reconheceu'}`
    : c.participantes.map((p) => `${p.nome.split(' ')[0]} ${ROTULO_PARTICIPACAO[p.situacao]}`).join(', ');
  if (c.divisao === 'amigo') {
    return `Compra de ${nomes.join(' e ')} no seu cartão · ${situacao}`;
  }
  return `Com ${nomes.join(' e ')} · ${ROTULO_DIVISAO[c.divisao]} · ${situacao}`;
}
