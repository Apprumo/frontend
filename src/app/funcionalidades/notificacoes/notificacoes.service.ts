import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

import { ambiente } from '../../nucleo/ambiente';

export type TipoNotificacao =
  | 'convite_amizade'
  | 'convite_aceito'
  | 'convite_recusado'
  | 'despesa_compartilhada'
  | 'despesa_reconhecida'
  | 'despesa_nao_reconhecida';

export type Notificacao = {
  id: string;
  tipo: TipoNotificacao;
  mensagem: string;
  rota: string;
  lida: boolean;
  lida_em: string | null;
  criado_em: string;
};

export type RespostaNotificacoes = {
  notificacoes: Notificacao[];
  nao_lidas: number;
};

/** J31 — sino do topo: últimas notificações e gatilhos reais (amigos/compartilhamento). */
@Injectable({ providedIn: 'root' })
export class ServicoNotificacoes {
  private readonly http = inject(HttpClient);

  listar() {
    return this.http
      .get<RespostaNotificacoes>(`${ambiente.apiUrl}/notificacoes/`)
      .pipe(map((resposta) => ({ notificacoes: resposta.notificacoes, nao_lidas: resposta.nao_lidas })));
  }

  ler(id: string) {
    return this.http.post<void>(`${ambiente.apiUrl}/notificacoes/${id}/ler/`, {});
  }

  lerTodas() {
    return this.http.post<void>(`${ambiente.apiUrl}/notificacoes/ler-todas/`, {});
  }
}
