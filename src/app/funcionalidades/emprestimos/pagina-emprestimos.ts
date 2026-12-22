import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { ResumoEmprestimos, ROTULO_SITUACAO, ServicoEmprestimos } from './emprestimos.service';

/** Fase 6 — visão consolidada "a receber" / "a pagar" (§8 da especificação). */
@Component({
  selector: 'app-pagina-emprestimos',
  imports: [RouterLink, NgIcon, HlmButtonImports, PipeDinheiro],
  providers: [provideIcons({ lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-6">
      <header class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-bold">Empréstimos</h1>
        <a hlmBtn routerLink="/emprestimos/novo"><ng-icon name="lucidePlus" /> Novo empréstimo</a>
      </header>
      @if (erro(); as mensagem) {
        <p class="text-destructive text-sm" role="alert">{{ mensagem }}</p>
      }
      @if (resumo(); as r) {
        <section class="flex flex-col gap-2">
          <h2 class="text-lg font-semibold">A receber</h2>
          @if (r.a_receber.length === 0) {
            <p class="text-muted-foreground text-sm">Nada pendente aqui.</p>
          } @else {
            <ul class="grid gap-3 sm:grid-cols-2">
              @for (item of r.a_receber; track item.id) {
                <li>
                  <a [routerLink]="['/emprestimos', item.id]" class="bg-card hover:border-primary flex flex-col gap-1 rounded-2xl border p-4 text-sm">
                    <span class="flex items-center justify-between gap-2">
                      <span class="font-semibold">{{ item.nome_contato || 'Sem nome' }}</span>
                      @if (item.atrasado) {
                        <span class="rounded-full px-2 py-0.5 text-xs text-white" style="background: var(--apprumo-cor-aviso)">Atrasado</span>
                      }
                    </span>
                    <span class="text-muted-foreground text-xs">{{ rotuloSituacao[item.situacao] }}</span>
                    <span class="text-lg font-bold">{{ item.saldo_pendente | dinheiro }}</span>
                  </a>
                </li>
              }
            </ul>
          }
        </section>
        <section class="flex flex-col gap-2">
          <h2 class="text-lg font-semibold">A pagar</h2>
          @if (r.a_pagar.length === 0) {
            <p class="text-muted-foreground text-sm">Nada pendente aqui.</p>
          } @else {
            <ul class="grid gap-3 sm:grid-cols-2">
              @for (item of r.a_pagar; track item.id) {
                <li>
                  <a [routerLink]="['/emprestimos', item.id]" class="bg-card hover:border-primary flex flex-col gap-1 rounded-2xl border p-4 text-sm">
                    <span class="flex items-center justify-between gap-2">
                      <span class="font-semibold">{{ item.nome_contato || 'Sem nome' }}</span>
                      @if (item.atrasado) {
                        <span class="rounded-full px-2 py-0.5 text-xs text-white" style="background: var(--apprumo-cor-aviso)">Atrasado</span>
                      }
                    </span>
                    <span class="text-muted-foreground text-xs">{{ rotuloSituacao[item.situacao] }}</span>
                    <span class="text-lg font-bold">{{ item.saldo_pendente | dinheiro }}</span>
                  </a>
                </li>
              }
            </ul>
          }
        </section>
      } @else if (!erro()) {
        <p class="text-muted-foreground text-sm" role="status">Carregando…</p>
      }
    </div>
  `,
})
export class PaginaEmprestimos {
  private readonly api = inject(ServicoEmprestimos);

  protected readonly rotuloSituacao = ROTULO_SITUACAO;
  protected readonly resumo = signal<ResumoEmprestimos | null>(null);
  protected readonly erro = signal<string | null>(null);

  constructor() {
    this.api.resumo().subscribe({
      next: (r) => this.resumo.set({ a_receber: r.a_receber, a_pagar: r.a_pagar }),
      error: (erro) =>
        this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar os empréstimos.')),
    });
  }
}
