import { ModeloReserva, StatusObjetivo } from './objetivos.service';

export const ROTULO_STATUS: Record<StatusObjetivo, string> = {
  ativo: 'Ativo',
  pausado: 'Pausado',
  concluido: 'Concluído',
};

export const CLASSE_STATUS: Record<StatusObjetivo, string> = {
  ativo: 'text-muted-foreground',
  pausado: 'text-muted-foreground',
  concluido: 'apprumo-ganho',
};

export const SELO_STATUS: Record<StatusObjetivo, string> = {
  ativo: 'apprumo-selo-primaria',
  pausado: 'apprumo-selo-neutro',
  concluido: 'apprumo-selo-sucesso',
};

export const MODELOS_RESERVA: { id: ModeloReserva; rotulo: string; ajuda: string }[] = [
  { id: '3', rotulo: '3 meses', ajuda: 'Básica' },
  { id: '6', rotulo: '6 meses', ajuda: 'A mais indicada' },
  { id: '12', rotulo: '12 meses', ajuda: 'Para renda instável' },
  { id: 'personalizado', rotulo: 'Personalizar', ajuda: 'Meses e/ou valor fixo' },
];
