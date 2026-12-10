import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { ambiente } from '../../nucleo/ambiente';
import { SituacaoDespesa } from './despesas.service';

/**
 * Espelha `GET /resumo-mes/` (J10). Todos os totais e saldos vêm prontos do backend
 * (`docs/calculos_financeiro.md`): a tela só formata.
 */
export type ResumoMes = {
  mensagem: string;
  mes: string;
  total_rendas: string;
  total_despesas: string;
  despesas_pagas: string;
  despesas_a_pagar: string;
  despesas_atrasadas: string;
  guardado_no_mes: string;
  investido_no_mes: string;
  saldo_atual: string;
  saldo_previsto: string;
  comprometido: string;
  /** Vale alimentação/refeição: fica fora do saldo da conta. */
  vale: { rendas: string; despesas: string; saldo: string };
  quantidade_despesas: number;
  quantidade_rendas: number;
  gastos_por_categoria: {
    categoria: { id: string; nome: string };
    total: string;
    percentual: string;
  }[];
  /** `tipo: 'fatura'` agrupa o que é do cartão; aí `id` é o do cartão. */
  proximas_a_pagar: {
    tipo: 'despesa' | 'fatura' | 'amigo';
    id: string;
    descricao: string;
    valor: string;
    data_no_mes: string;
    situacao: SituacaoDespesa;
  }[];
};

@Injectable({ providedIn: 'root' })
export class ServicoResumoMes {
  private readonly http = inject(HttpClient);

  obter(mes: string) {
    return this.http.get<ResumoMes>(`${ambiente.apiUrl}/resumo-mes/`, { params: { mes } });
  }
}
