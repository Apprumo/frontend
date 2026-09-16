import { computed, Injectable, signal } from '@angular/core';

const CHAVE_ACESSO = 'apprumo.token-acesso';
const CHAVE_REFRESH = 'apprumo.token-refresh';

@Injectable({ providedIn: 'root' })
export class ServicoAuth {
  readonly tokenAcesso = signal<string | null>(sessionStorage.getItem(CHAVE_ACESSO));
  readonly tokenRefresh = signal<string | null>(sessionStorage.getItem(CHAVE_REFRESH));
  readonly autenticado = computed(() => this.tokenAcesso() != null);

  guardarSessao(access: string, refresh: string): void {
    sessionStorage.setItem(CHAVE_ACESSO, access);
    sessionStorage.setItem(CHAVE_REFRESH, refresh);
    this.tokenAcesso.set(access);
    this.tokenRefresh.set(refresh);
  }

  sair(): void {
    sessionStorage.removeItem(CHAVE_ACESSO);
    sessionStorage.removeItem(CHAVE_REFRESH);
    this.tokenAcesso.set(null);
    this.tokenRefresh.set(null);
  }
}
