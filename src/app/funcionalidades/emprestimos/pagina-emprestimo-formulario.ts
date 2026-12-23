import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { Amigo, ServicoAmigos } from '../amigos/amigos.service';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { PedidoEmprestimo, ServicoEmprestimos, TipoEmprestimo } from './emprestimos.service';

/** Fase 6 — novo empréstimo: concedido ou tomado, amigo cadastrado ou nome
 * livre (§3.1, §6), com plano de parcelas opcional (§5). */
@Component({
  selector: 'app-pagina-emprestimo-formulario',
  imports: [HlmButtonImports, HlmInputImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto flex w-full max-w-2xl lg:max-w-3xl flex-col gap-5 p-4 md:p-6">
      <header class="flex items-center justify-between gap-3">
        <h1 class="text-2xl apprumo-titulo">Novo empréstimo</h1>
        <button hlmBtn variant="ghost" type="button" (click)="voltar()">Cancelar</button>
      </header>
      <section class="bg-card flex flex-col gap-4 rounded-2xl border p-4 md:p-6 shadow-[var(--apprumo-sombra-sm)] transition-all duration-200 hover:shadow-[var(--apprumo-sombra-md)] hover:border-primary/30">
        <fieldset class="flex flex-col gap-2">
          <legend class="mb-1 text-sm font-medium">Tipo</legend>
          <div class="flex flex-wrap gap-2">
            <button hlmBtn size="sm" type="button" [variant]="tipo() === 'concedido' ? 'default' : 'outline'" [attr.aria-pressed]="tipo() === 'concedido'" (click)="tipo.set('concedido')">
              Eu emprestei
            </button>
            <button hlmBtn size="sm" type="button" [variant]="tipo() === 'tomado' ? 'default' : 'outline'" [attr.aria-pressed]="tipo() === 'tomado'" (click)="tipo.set('tomado')">
              Peguei emprestado
            </button>
          </div>
        </fieldset>

        <fieldset class="flex flex-col gap-2">
          <legend class="mb-1 text-sm font-medium">Com quem</legend>
          <div class="flex flex-wrap gap-2">
            <button hlmBtn size="sm" type="button" [variant]="usaAmigo() ? 'default' : 'outline'" [attr.aria-pressed]="usaAmigo()" (click)="usaAmigo.set(true)">
              Amigo cadastrado
            </button>
            <button hlmBtn size="sm" type="button" [variant]="!usaAmigo() ? 'default' : 'outline'" [attr.aria-pressed]="!usaAmigo()" (click)="usaAmigo.set(false)">
              Não usa o Apprumo
            </button>
          </div>
          @if (usaAmigo()) {
            <select class="bg-input/50 h-9 rounded-3xl border border-transparent px-3 text-sm" (change)="amizade.set($any($event.target).value)">
              <option value="" [selected]="amizade() === ''">Escolha…</option>
              @for (a of amigos(); track a.id) {
                <option [value]="a.id" [selected]="a.id === amizade()">{{ a.nome }}</option>
              }
            </select>
            @if (amigos().length === 0) {
              <p class="text-muted-foreground text-xs">Você ainda não tem amigos aceitos no Apprumo.</p>
            }
          } @else {
            <input hlmInput placeholder="Nome da pessoa" [value]="nomeContato()" (input)="nomeContato.set($any($event.target).value)" />
          }
        </fieldset>

        <label class="flex flex-col gap-1 text-sm font-medium">
          Valor total
          <input hlmInput type="number" min="0.01" step="0.01" placeholder="0,00" [value]="valorTotal()" (input)="valorTotal.set($any($event.target).value)" />
        </label>
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="flex flex-col gap-1 text-sm font-medium">
            Data
            <input hlmInput type="date" [value]="data()" (input)="data.set($any($event.target).value)" />
          </label>
          <label class="flex flex-col gap-1 text-sm font-medium">
            Devolução prevista (opcional)
            <input hlmInput type="date" [value]="dataPrevista()" (input)="dataPrevista.set($any($event.target).value)" />
          </label>
        </div>

        <fieldset class="flex flex-col gap-2">
          <legend class="mb-1 text-sm font-medium">Parcelamento (opcional)</legend>
          <label class="flex items-center gap-2 text-sm">
            <input type="checkbox" [checked]="comParcelas()" (change)="comParcelas.set($any($event.target).checked)" />
            Combinamos um plano de parcelas
          </label>
          @if (comParcelas()) {
            <input hlmInput type="number" min="2" max="48" placeholder="Quantidade de parcelas" [value]="quantidadeParcelas()" (input)="quantidadeParcelas.set($any($event.target).value)" />
          }
        </fieldset>

        <label class="flex flex-col gap-1 text-sm font-medium">
          Observação (opcional)
          <input hlmInput placeholder="Ex.: combinado por Pix" [value]="observacao()" (input)="observacao.set($any($event.target).value)" />
        </label>

        @if (erro(); as mensagem) {
          <p class="text-destructive text-sm" role="alert">{{ mensagem }}</p>
        }
        <div class="flex justify-end">
          <button hlmBtn type="button" (click)="salvar()">Salvar</button>
        </div>
      </section>
    </div>
  `,
})
export class PaginaEmprestimoFormulario {
  private readonly api = inject(ServicoEmprestimos);
  private readonly apiAmigos = inject(ServicoAmigos);
  private readonly router = inject(Router);

  protected readonly tipo = signal<TipoEmprestimo>('concedido');
  protected readonly usaAmigo = signal(true);
  protected readonly amigos = signal<Amigo[]>([]);
  protected readonly amizade = signal('');
  protected readonly nomeContato = signal('');
  protected readonly valorTotal = signal('');
  protected readonly data = signal(new Date().toISOString().slice(0, 10));
  protected readonly dataPrevista = signal('');
  protected readonly comParcelas = signal(false);
  protected readonly quantidadeParcelas = signal('');
  protected readonly observacao = signal('');
  protected readonly erro = signal<string | null>(null);

  constructor() {
    this.apiAmigos.listar().subscribe({
      next: (r) => this.amigos.set(r.amigos),
      error: () => undefined,
    });
  }

  async salvar(): Promise<void> {
    const valor = Number(this.valorTotal());
    if (!valor || valor <= 0) {
      this.erro.set('Informe um valor maior que zero.');
      return;
    }
    if (!this.data()) {
      this.erro.set('Informe a data.');
      return;
    }
    if (this.usaAmigo() && !this.amizade()) {
      this.erro.set('Escolha um amigo.');
      return;
    }
    if (!this.usaAmigo() && !this.nomeContato().trim()) {
      this.erro.set('Informe o nome da pessoa.');
      return;
    }
    const pedido: PedidoEmprestimo = {
      tipo: this.tipo(),
      valor_total: valor.toFixed(2),
      data: this.data(),
    };
    if (this.usaAmigo()) {
      pedido.amizade = this.amizade();
    } else {
      pedido.nome_contato = this.nomeContato().trim();
    }
    if (this.dataPrevista()) {
      pedido.data_prevista_devolucao = this.dataPrevista();
    }
    if (this.observacao().trim()) {
      pedido.observacao = this.observacao().trim();
    }
    if (this.comParcelas() && Number(this.quantidadeParcelas()) >= 2) {
      pedido.quantidade_parcelas = Number(this.quantidadeParcelas());
    }
    try {
      const resposta = await firstValueFrom(this.api.criar(pedido));
      await this.router.navigate(['/emprestimos', resposta.id]);
    } catch (erro) {
      this.erro.set(mensagemDaApi(erro, 'Não foi possível salvar o empréstimo.'));
    }
  }

  protected voltar() {
    return this.router.navigate(['/emprestimos']);
  }
}
