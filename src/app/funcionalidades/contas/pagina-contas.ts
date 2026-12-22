import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideUpload } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { diaEMes } from '../../compartilhado/mes';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { ContaBancaria, ROTULO_TIPO_CONTA, ServicoContas, textoFormatos } from './contas.service';

/** J28 — Contas bancárias de onde vêm os extratos. Não pede senha do banco. */
@Component({
  selector: 'app-pagina-contas',
  imports: [RouterLink, NgIcon, HlmButtonImports],
  providers: [provideIcons({ lucidePlus, lucideUpload })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-5 p-4 md:p-6">
      <header class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl apprumo-titulo">Contas bancárias</h1>
        <div class="flex gap-2">
          <a hlmBtn variant="outline" routerLink="/importar"><ng-icon name="lucideUpload" /> Importar extrato</a>
          <a hlmBtn routerLink="/contas/nova"><ng-icon name="lucidePlus" /> Nova conta</a>
        </div>
      </header>
      <p class="text-muted-foreground text-sm">
        O Apprumo não se conecta ao banco nem pede a senha dele. Exporte o extrato no app do banco e importe aqui.
      </p>
      @if (erro(); as mensagem) {
        <p class="text-destructive text-sm" role="alert">{{ mensagem }}</p>
      }
      @if (contas(); as lista) {
        @if (lista.length === 0) {
          <div class="bg-card flex flex-col items-center gap-3 rounded-2xl border p-8 text-center shadow-[var(--apprumo-sombra-sm)] transition-all duration-200 hover:shadow-[var(--apprumo-sombra-md)] hover:border-primary/30">
            <p class="text-muted-foreground">Nenhuma conta ainda.</p>
            <a hlmBtn routerLink="/contas/nova"><ng-icon name="lucidePlus" /> Nova conta</a>
          </div>
        } @else {
          <ul class="grid gap-3 sm:grid-cols-2" aria-label="Suas contas">
            @for (c of lista; track c.id) {
              <li class="bg-card flex flex-col gap-2 rounded-2xl border p-4 text-sm shadow-[var(--apprumo-sombra-sm)] transition-all duration-200 hover:shadow-[var(--apprumo-sombra-md)] hover:border-primary/30">
                <div class="flex items-start justify-between gap-2">
                  <span>
                    <span class="block font-semibold">{{ c.apelido }}</span>
                    <span class="text-muted-foreground text-xs">{{ rotuloTipo[c.tipo] }} · {{ c.nome_banco }}</span>
                  </span>
                  <a hlmBtn size="sm" variant="ghost" [routerLink]="['/contas', c.id, 'editar']">Editar</a>
                </div>
                <span class="text-muted-foreground text-xs">Formatos aceitos: {{ formatos(c.formatos) }}</span>
                @if (c.ultima_importacao; as u) {
                  <span class="text-xs">Último extrato: {{ diaEMes(u.periodo_inicio) }} a {{ diaEMes(u.periodo_fim) }} · {{ u.quantidade }} lançamento(s)</span>
                } @else {
                  <span class="text-muted-foreground text-xs">Nenhum extrato importado.</span>
                }
                @if (c.falta_importar_mes) {
                  <span class="text-xs" style="color: var(--apprumo-cor-aviso)">Falta importar o mês passado.</span>
                }
                <a hlmBtn size="sm" variant="outline" routerLink="/importar" [queryParams]="{ conta: c.id }" class="self-start">Importar extrato</a>
              </li>
            }
          </ul>
        }
      } @else if (!erro()) {
        <p class="text-muted-foreground text-sm" role="status">Carregando…</p>
      }
    </div>
  `,
})
export class PaginaContas {
  private readonly api = inject(ServicoContas);

  protected readonly rotuloTipo = ROTULO_TIPO_CONTA;
  protected readonly formatos = textoFormatos;
  protected readonly diaEMes = diaEMes;
  protected readonly contas = signal<ContaBancaria[] | null>(null);
  protected readonly erro = signal<string | null>(null);

  constructor() {
    this.api.listar().subscribe({
      next: (r) => this.contas.set(r.contas),
      error: (erro) => this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar as contas.')),
    });
  }
}
