import { computed, inject, Injectable, signal } from '@angular/core';

import { ServicoPreferencias } from '../funcionalidades/autenticacao/preferencias.service';
import { ServicoPainel } from '../funcionalidades/inicio/painel.service';

const CHAVE_ACESSO = 'apprumo.token-acesso';
const CHAVE_REFRESH = 'apprumo.token-refresh';

/**
 * Sessão em localStorage para sobreviver a fechar e reabrir o app (PWA no celular).
 * A expiração por inatividade (~30 min) é garantida pelo backend: refresh de 30 min com rotação.
 */
@Injectable({ providedIn: 'root' })
export class ServicoAuth {
  private readonly painel = inject(ServicoPainel);
  private readonly preferencias = inject(ServicoPreferencias);

  readonly tokenAcesso = signal<string | null>(localStorage.getItem(CHAVE_ACESSO));
  readonly tokenRefresh = signal<string | null>(localStorage.getItem(CHAVE_REFRESH));
  readonly autenticado = computed(() => this.tokenAcesso() != null);

  guardarSessao(access: string, refresh: string): void {
    localStorage.setItem(CHAVE_ACESSO, access);
    localStorage.setItem(CHAVE_REFRESH, refresh);
    this.tokenAcesso.set(access);
    this.tokenRefresh.set(refresh);
  }

  sair(): void {
    localStorage.removeItem(CHAVE_ACESSO);
    localStorage.removeItem(CHAVE_REFRESH);
    // Limpa também onde a sessão ficava antes desta mudança.
    sessionStorage.removeItem(CHAVE_ACESSO);
    sessionStorage.removeItem(CHAVE_REFRESH);
    this.tokenAcesso.set(null);
    this.tokenRefresh.set(null);
    // Computador compartilhado: o painel de quem saiu não pode aparecer, nem
    // por um instante, pra quem entrar a seguir.
    this.painel.invalidar();
    this.preferencias.invalidar();
  }
}
