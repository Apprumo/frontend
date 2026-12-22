import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Banco, ROTULO_TIPO_CONTA, ServicoContas, TipoConta, textoFormatos } from './contas.service';

/** J28 — Nova conta e edição. Ao lado, o que o Apprumo lê de cada banco. */
@Component({
  selector: 'app-pagina-conta-formulario',
  imports: [HlmButtonImports, HlmInputImports, CaixaDialogo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-5 p-4 md:p-6">
      <header class="flex items-center justify-between gap-3">
        <h1 class="text-2xl apprumo-titulo">{{ id ? 'Editar conta' : 'Nova conta' }}</h1>
        <button hlmBtn variant="ghost" type="button" (click)="voltar()">Cancelar</button>
      </header>
      <div class="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <section class="bg-card flex flex-col gap-4 rounded-2xl border p-4 md:p-6 shadow-[var(--apprumo-sombra-sm)] transition-all duration-200 hover:shadow-[var(--apprumo-sombra-md)] hover:border-primary/30">
          <label class="flex flex-col gap-1 text-sm font-medium">
            Banco
            <select class="bg-input/50 h-9 rounded-3xl border border-transparent px-3 text-sm" (change)="banco.set($any($event.target).value)">
              <option value="" [selected]="banco() === ''">Escolha…</option>
              @for (b of bancos(); track b.id) {
                <option [value]="b.id" [selected]="b.id === banco()">{{ b.nome }}</option>
              }
            </select>
          </label>
          @if (bancoEscolhido(); as b) {
            <p class="text-muted-foreground text-xs">
              Formatos testados: {{ formatos(b.formatos) }}.
              @if (!b.formatos.pdf_conta) {
                PDF ainda não foi testado para este banco: exporte em OFX ou CSV.
              }
            </p>
          }
          <fieldset class="flex flex-col gap-2">
            <legend class="mb-1 text-sm font-medium">Tipo</legend>
            <div class="flex flex-wrap gap-2">
              @for (t of tipos; track t.id) {
                <button hlmBtn size="sm" type="button" [variant]="tipo() === t.id ? 'default' : 'outline'" [attr.aria-pressed]="tipo() === t.id" (click)="tipo.set(t.id)">{{ t.rotulo }}</button>
              }
            </div>
          </fieldset>
          <label class="flex flex-col gap-1 text-sm font-medium">
            Apelido
            <input hlmInput maxlength="60" placeholder="Ex.: Conta do salário" [value]="apelido()" (input)="apelido.set($any($event.target).value)" />
          </label>
          @if (erro(); as mensagem) {
            <p class="text-destructive text-sm" role="alert">{{ mensagem }}</p>
          }
          <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            @if (id) {
              <button hlmBtn variant="destructive" type="button" (click)="confirmarExclusao.set(true)">Excluir conta</button>
            } @else {
              <span></span>
            }
            <button hlmBtn type="button" (click)="salvar()">Salvar</button>
          </div>
        </section>
        <aside class="bg-card flex flex-col gap-2 rounded-2xl border p-4 text-sm shadow-[var(--apprumo-sombra-sm)] transition-all duration-200 hover:shadow-[var(--apprumo-sombra-md)] hover:border-primary/30" aria-label="Leitura por banco">
          <h2 class="font-semibold">O que o Apprumo lê</h2>
          <table class="w-full text-xs">
            <thead><tr class="text-muted-foreground text-left"><th class="py-1 font-normal">Banco</th><th class="py-1 font-normal">Formatos</th></tr></thead>
            <tbody class="divide-y">
              @for (b of bancos(); track b.id) {
                <tr><td class="py-1">{{ b.nome }}</td><td class="py-1">{{ formatos(b.formatos) }}</td></tr>
              }
            </tbody>
          </table>
          <p class="text-muted-foreground text-xs">OFX e CSV funcionam com qualquer banco. Cartão de crédito fica em Cartões.</p>
        </aside>
      </div>
    </div>
    @if (confirmarExclusao()) {
      <app-caixa-dialogo titulo="Excluir conta" (fechar)="confirmarExclusao.set(false)">
        <p class="text-sm">Os lançamentos já importados continuam. Só não dá mais para importar desta conta.</p>
        <div class="flex flex-col gap-2 sm:flex-row-reverse">
          <button hlmBtn variant="destructive" type="button" (click)="excluir()">Excluir</button>
          <button hlmBtn variant="ghost" type="button" (click)="confirmarExclusao.set(false)">Cancelar</button>
        </div>
      </app-caixa-dialogo>
    }
  `,
})
export class PaginaContaFormulario {
  private readonly api = inject(ServicoContas);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id');
  protected readonly formatos = textoFormatos;
  protected readonly tipos = (Object.keys(ROTULO_TIPO_CONTA) as TipoConta[]).map((id) => ({
    id,
    rotulo: ROTULO_TIPO_CONTA[id],
  }));
  protected readonly bancos = signal<Banco[]>([]);
  readonly banco = signal('');
  readonly tipo = signal<TipoConta>('corrente');
  readonly apelido = signal('');
  protected readonly erro = signal<string | null>(null);
  protected readonly confirmarExclusao = signal(false);

  protected bancoEscolhido(): Banco | null {
    return this.bancos().find((b) => b.id === this.banco()) ?? null;
  }

  constructor() {
    this.api.bancos().subscribe({ next: (r) => this.bancos.set(r.bancos), error: () => undefined });
    if (this.id) {
      this.api.obter(this.id).subscribe({
        next: (c) => {
          this.banco.set(c.banco);
          this.tipo.set(c.tipo);
          this.apelido.set(c.apelido);
        },
        error: (erro) => this.erro.set(mensagemDaApi(erro, 'Conta não encontrada.')),
      });
    }
  }

  async salvar(): Promise<void> {
    if (!this.banco() || !this.apelido().trim()) {
      this.erro.set('Escolha o banco e dê um apelido para a conta.');
      return;
    }
    const pedido = { banco: this.banco(), tipo: this.tipo(), apelido: this.apelido().trim() };
    try {
      await firstValueFrom(this.id ? this.api.editar(this.id, pedido) : this.api.criar(pedido));
      await this.router.navigate(['/contas']);
    } catch (erro) {
      this.erro.set(mensagemDaApi(erro, 'Não foi possível salvar a conta.'));
    }
  }

  async excluir(): Promise<void> {
    if (!this.id) {
      return;
    }
    try {
      await firstValueFrom(this.api.excluir(this.id));
      this.confirmarExclusao.set(false);
      await this.router.navigate(['/contas']);
    } catch (erro) {
      this.confirmarExclusao.set(false);
      this.erro.set(mensagemDaApi(erro, 'Não foi possível excluir a conta.'));
    }
  }

  protected voltar() {
    return this.router.navigate(['/contas']);
  }
}
