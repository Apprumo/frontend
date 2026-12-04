import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { ambiente } from '../../nucleo/ambiente';

/** Espelha `/despesas/{id}/parcelas/` e `/parcelamentos/simular/` (docs/api.md). */
export type SituacaoParcela = 'paga' | 'atrasada' | 'proxima' | 'futura';

export type ParcelasDaCompra = {
  mensagem: string;
  despesa: {
    id: string;
    descricao: string;
    valor_total: string;
    numero_parcelas: number;
    data: string;
    cartao: { id: string; nome: string };
  };
  pagas: number;
  ja_pago: string;
  falta_pagar: string;
  parcelas: {
    id: string;
    numero: number;
    valor: string;
    mes_fatura: string;
    vencimento: string;
    situacao: SituacaoParcela;
    paga_em: string | null;
  }[];
};

export type SimulacaoParcelas = {
  mensagem: string;
  numero_parcelas: number;
  valor_parcela: string;
  valor_ultima: string;
  parcelas: string[];
};

@Injectable({ providedIn: 'root' })
export class ServicoParcelamento {
  private readonly http = inject(HttpClient);

  listar(idDespesa: string) {
    return this.http.get<ParcelasDaCompra>(`${ambiente.apiUrl}/despesas/${idDespesa}/parcelas/`);
  }

  pagarProxima(idDespesa: string) {
    return this.http.post<ParcelasDaCompra>(
      `${ambiente.apiUrl}/despesas/${idDespesa}/parcelas/pagar-proxima/`,
      {},
    );
  }

  desfazerUltima(idDespesa: string) {
    return this.http.post<ParcelasDaCompra>(
      `${ambiente.apiUrl}/despesas/${idDespesa}/parcelas/desfazer-ultima/`,
      {},
    );
  }

  /** Valores das parcelas antes de salvar: quem divide é o backend. */
  simular(valor: string, numeroParcelas: number) {
    return this.http.post<SimulacaoParcelas>(`${ambiente.apiUrl}/parcelamentos/simular/`, {
      valor,
      numero_parcelas: numeroParcelas,
    });
  }
}
