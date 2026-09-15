import { computed, Injectable, signal } from '@angular/core';

const CHAVE_TOKEN = 'apprumo.token-acesso';

@Injectable({ providedIn: 'root' })
export class ServicoAuth {
  readonly tokenAcesso = signal<string | null>(sessionStorage.getItem(CHAVE_TOKEN));
  readonly autenticado = computed(() => this.tokenAcesso() != null);

  guardarToken(token: string): void {
    sessionStorage.setItem(CHAVE_TOKEN, token);
    this.tokenAcesso.set(token);
  }

  sair(): void {
    sessionStorage.removeItem(CHAVE_TOKEN);
    this.tokenAcesso.set(null);
  }
}
