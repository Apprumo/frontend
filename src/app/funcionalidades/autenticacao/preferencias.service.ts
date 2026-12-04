import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { ambiente } from '../../nucleo/ambiente';
import { Aparencia } from '../../nucleo/servico-tema';

export type RespostaAparencia = Aparencia & {
  mensagem: string;
  atualizado_em: string | null;
};

/** Preferências da conta (J21, J22): valem em qualquer aparelho em que o usuário entrar. */
@Injectable({ providedIn: 'root' })
export class ServicoPreferencias {
  private readonly http = inject(HttpClient);

  obterAparencia() {
    return this.http.get<RespostaAparencia>(`${ambiente.apiUrl}/auth/usuario/aparencia/`);
  }

  salvarAparencia(aparencia: Aparencia) {
    return this.http.patch<RespostaAparencia>(
      `${ambiente.apiUrl}/auth/usuario/aparencia/`,
      aparencia,
    );
  }
}
