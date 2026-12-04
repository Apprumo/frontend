import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

import { ambiente } from '../../nucleo/ambiente';

/** Espelha `/cartoes/` (docs/api.md). Comprometido, disponível e fatura vêm calculados. */
export type SituacaoFatura = 'aberta' | 'fechada_a_pagar' | 'paga' | 'atrasada';

export type Cartao = {
  id: string;
  nome: string;
  final: string | null;
  limite: string;
  dia_fechamento: number;
  dia_vencimento: number;
  criado_em: string;
  comprometido: string;
  limite_disponivel: string;
  fatura_atual: {
    mes: string;
    total: string;
    situacao: SituacaoFatura;
    data_vencimento: string;
  };
};

export type PedidoCartao = Pick<
  Cartao,
  'nome' | 'final' | 'limite' | 'dia_fechamento' | 'dia_vencimento'
>;

export type LancamentoFatura = {
  id: string;
  descricao: string;
  observacao: string;
  categoria: { id: string; nome: string };
  data: string;
  valor: string;
  tipo: 'compra' | 'parcela' | 'fixa';
  parcela: { numero: number; total: number } | null;
};

export type Fatura = {
  mensagem: string;
  mes: string;
  periodo_inicio: string;
  data_fechamento: string;
  data_vencimento: string;
  situacao: SituacaoFatura;
  total: string;
  sua_parte: string;
  de_amigos: string;
  lancamentos: LancamentoFatura[];
};

@Injectable({ providedIn: 'root' })
export class ServicoCartao {
  private readonly http = inject(HttpClient);
  private readonly url = `${ambiente.apiUrl}/cartoes/`;

  listar() {
    return this.http
      .get<{ mensagem: string; cartoes: Cartao[] }>(this.url)
      .pipe(map((resposta) => resposta.cartoes));
  }

  obter(id: string) {
    return this.http.get<Cartao & { mensagem: string }>(`${this.url}${id}/`);
  }

  criar(pedido: PedidoCartao) {
    return this.http.post<Cartao & { mensagem: string }>(this.url, pedido);
  }

  editar(id: string, pedido: Partial<PedidoCartao>) {
    return this.http.patch<Cartao & { mensagem: string }>(`${this.url}${id}/`, pedido);
  }

  excluir(id: string) {
    return this.http.delete<{ mensagem: string }>(`${this.url}${id}/`);
  }

  fatura(id: string, mes: string) {
    return this.http.get<Fatura>(`${this.url}${id}/faturas/${mes}/`);
  }

  pagarFatura(id: string, mes: string) {
    return this.http.post<Fatura>(`${this.url}${id}/faturas/${mes}/pagar/`, {});
  }

  desfazerPagamentoFatura(id: string, mes: string) {
    return this.http.post<Fatura>(`${this.url}${id}/faturas/${mes}/desfazer-pagamento/`, {});
  }
}
