import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

import { ambiente } from '../../nucleo/ambiente';

/** Espelha `/rendas/` (docs/api.md). `mes_referencia` e `encerrada_em` são `AAAA-MM`. */
export type TipoRenda = 'fixa' | 'extra';

export type Renda = {
  id: string;
  descricao: string;
  valor: string;
  tipo: TipoRenda;
  /** Vale alimentação/refeição: soma no saldo do vale, não no da conta. */
  no_vale: boolean;
  mes_referencia: string;
  encerrada_em: string | null;
  criado_em: string;
};

export type PedidoRenda = Pick<Renda, 'descricao' | 'valor' | 'tipo' | 'no_vale' | 'mes_referencia'>;

@Injectable({ providedIn: 'root' })
export class ServicoRenda {
  private readonly http = inject(HttpClient);
  private readonly url = `${ambiente.apiUrl}/rendas/`;

  listar(mes: string) {
    return this.http
      .get<{ mensagem: string; mes: string; rendas: Renda[] }>(this.url, { params: { mes } })
      .pipe(map((resposta) => resposta.rendas));
  }

  obter(id: string) {
    return this.http.get<Renda & { mensagem: string }>(`${this.url}${id}/`);
  }

  criar(pedido: PedidoRenda) {
    return this.http.post<Renda & { mensagem: string }>(this.url, pedido);
  }

  editar(id: string, pedido: Partial<PedidoRenda>) {
    return this.http.patch<Renda & { mensagem: string }>(`${this.url}${id}/`, pedido);
  }

  excluir(id: string) {
    return this.http.delete<{ mensagem: string }>(`${this.url}${id}/`);
  }

  encerrar(id: string, mes: string) {
    return this.http.post<Renda & { mensagem: string }>(`${this.url}${id}/encerrar/`, { mes });
  }
}
