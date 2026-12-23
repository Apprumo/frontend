import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowDown, lucideArrowUp, lucideHandCoins, lucidePlus } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import {
  ResumoEmprestimos,
  ROTULO_SITUACAO,
  SELO_SITUACAO,
  ServicoEmprestimos,
  SituacaoEmprestimo,
} from './emprestimos.service';

/** Fase 6 — visão consolidada "a receber" / "a pagar" (§8 da especificação). */
@Component({
  selector: 'app-pagina-emprestimos',
  imports: [IndicadorCarregamento, NgTemplateOutlet, RouterLink, NgIcon, HlmButtonImports, PipeDinheiro],
  providers: [provideIcons({ lucideArrowDown, lucideArrowUp, lucideHandCoins, lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto flex w-full max-w-5xl lg:max-w-6xl xl:max-w-7xl flex-col gap-6 p-4 md:p-6">
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-col gap-0.5">
          <p class="apprumo-eyebrow">Combinados entre pessoas</p>
          <h1 class="text-2xl apprumo-titulo">Empréstimos</h1>
        </div>
        <a hlmBtn routerLink="/emprestimos/novo"><ng-icon name="lucidePlus" /> Novo empréstimo</a>
      </header>

      @if (erro(); as mensagem) {
        <p class="text-destructive text-sm" role="alert">{{ mensagem }}</p>
      }

      @if (resumo(); as r) {
        <div class="grid gap-4 sm:grid-cols-2">
          <ng-container
            [ngTemplateOutlet]="bloco"
            [ngTemplateOutletContext]="{
              titulo: 'A receber',
              descricao: 'Dinheiro que vão te devolver',
              icone: 'lucideArrowDown',
              tom: 'apprumo-ganho',
              itens: r.a_receber,
            }"
          />
          <ng-container
            [ngTemplateOutlet]="bloco"
            [ngTemplateOutletContext]="{
              titulo: 'A pagar',
              descricao: 'Dinheiro que você vai devolver',
              icone: 'lucideArrowUp',
              tom: 'apprumo-perda',
              itens: r.a_pagar,
            }"
          />
        </div>
      } @else if (!erro()) {
        <app-carregando />
      }
    </div>

    <ng-template #bloco let-titulo="titulo" let-descricao="descricao" let-icone="icone" let-tom="tom" let-itens="itens">
      <section class="apprumo-cartao flex flex-col gap-3 p-4">
        <div class="flex items-center gap-3">
          <span class="bg-muted flex size-9 items-center justify-center rounded-full" [class]="tom" aria-hidden="true">
            <ng-icon [name]="icone" />
          </span>
          <div>
            <h2 class="font-semibold">{{ titulo }}</h2>
            <p class="text-muted-foreground text-xs">{{ descricao }}</p>
          </div>
        </div>
        @if (itens.length === 0) {
          <p class="text-muted-foreground flex flex-1 items-center justify-center gap-2 rounded-xl border border-dashed py-6 text-sm">
            <ng-icon name="lucideHandCoins" /> Nada pendente aqui.
          </p>
        } @else {
          <ul class="flex flex-col gap-2">
            @for (item of itens; track item.id) {
              <li>
                <a
                  [routerLink]="['/emprestimos', item.id]"
                  class="bg-background hover:border-primary/40 flex items-center justify-between gap-3 rounded-2xl border p-3 text-sm no-underline transition-colors"
                >
                  <span class="min-w-0">
                    <span class="flex items-center gap-2">
                      <span class="truncate font-semibold text-foreground">{{ item.nome_contato || 'Sem nome' }}</span>
                      @if (item.atrasado) {
                        <span class="apprumo-selo apprumo-selo-perigo">Atrasado</span>
                      }
                    </span>
                    <span class="apprumo-selo mt-1" [class]="selo(item.situacao)">{{ rotulo(item.situacao) }}</span>
                  </span>
                  <span class="apprumo-dinheiro apprumo-titulo shrink-0 text-lg">{{ item.saldo_pendente | dinheiro }}</span>
                </a>
              </li>
            }
          </ul>
        }
      </section>
    </ng-template>
  `,
})
export class PaginaEmprestimos {
  private readonly api = inject(ServicoEmprestimos);

  protected readonly resumo = signal<ResumoEmprestimos | null>(null);
  protected readonly erro = signal<string | null>(null);

  /** Indexação isolada aqui (não no template): o contexto do ng-template
   * compartilhado via NgTemplateOutlet não propaga o tipo literal de `situacao`. */
  protected rotulo(situacao: SituacaoEmprestimo): string {
    return ROTULO_SITUACAO[situacao];
  }

  protected selo(situacao: SituacaoEmprestimo): string {
    return SELO_SITUACAO[situacao];
  }

  constructor() {
    this.api.resumo().subscribe({
      next: (r) => this.resumo.set({ a_receber: r.a_receber, a_pagar: r.a_pagar }),
      error: (erro) =>
        this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar os empréstimos.')),
    });
  }
}
