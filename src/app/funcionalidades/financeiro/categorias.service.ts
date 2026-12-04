import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

import { ambiente } from '../../nucleo/ambiente';

/** Espelha `/categorias/` (docs/api.md). */
export type Categoria = {
  id: string;
  nome: string;
  criado_em: string;
};

@Injectable({ providedIn: 'root' })
export class ServicoCategoria {
  private readonly http = inject(HttpClient);
  private readonly url = `${ambiente.apiUrl}/categorias/`;

  listar() {
    return this.http
      .get<{ mensagem: string; categorias: Categoria[] }>(this.url)
      .pipe(map((resposta) => resposta.categorias));
  }

  criar(nome: string) {
    return this.http.post<Categoria & { mensagem: string }>(this.url, { nome });
  }

  renomear(id: string, nome: string) {
    return this.http.patch<Categoria & { mensagem: string }>(`${this.url}${id}/`, { nome });
  }

  excluir(id: string) {
    return this.http.delete<{ mensagem: string }>(`${this.url}${id}/`);
  }
}
