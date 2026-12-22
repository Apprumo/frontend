import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Emprestimo, ROTULO_SITUACAO, ServicoEmprestimos } from './emprestimos.service';

/** Fase 6 — detalhe do empréstimo: parcelas, devoluções, registrar e finalizar
 * (§4, §5, §7 da especificação). */
@Component({
  selector: 'app-pagina-emprestimo-detalhe',
  imports: [HlmButtonImports, HlmInputImports, PipeDinheiro, CaixaDialogo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto flex w-full max-w-3xl flex-col gap-5 p-4 md:p-6">
      @if (erro(); as mensagem) {
        <p class="text-destructive text-sm" role="alert">{{ mensagem }}</p>
      }
      @if (emprestimo(); as e) {
        <header class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-2xl font-bold">{{ e.nome_contato || 'Sem nome' }}</h1>
            <p class="text-muted-foreground text-sm">
              {{ e.tipo === 'concedido' ? 'Você emprestou' : 'Você pegou emprestado' }} ·
              {{ rotuloSituacao[e.situacao] }}
            </p>
          </div>
          <button hlmBtn variant="ghost" type="button" (click)="voltar()">Voltar</button>
        </header>

        <section class="bg-card grid gap-3 rounded-2xl border p-4 sm:grid-cols-3">
          <div>
            <span class="text-muted-foreground text-xs">Valor total</span>
            <p class="text-lg font-bold">{{ e.valor_total | dinheiro }}</p>
          </div>
          <div>
            <span class="text-muted-foreground text-xs">Já devolvido</span>
            <p class="text-lg font-bold">{{ e.valor_devolvido | dinheiro }}</p>
          </div>
          <div>
            <span class="text-muted-foreground text-xs">Saldo pendente</span>
            <p class="text-lg font-bold">{{ e.saldo_pendente | dinheiro }}</p>
          </div>
        </section>

        @if (e.parcelas.length > 0) {
          <section class="flex flex-col gap-2">
            <h2 class="text-lg font-semibold">Parcelas</h2>
            <table class="bg-card w-full rounded-2xl border text-sm">
              <thead>
                <tr class="text-muted-foreground text-left">
                  <th class="p-2 font-normal">Nº</th>
                  <th class="p-2 font-normal">Acordado</th>
                  <th class="p-2 font-normal">Pago</th>
                  <th class="p-2 font-normal">Situação</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                @for (p of e.parcelas; track p.numero) {
                  <tr>
                    <td class="p-2">{{ p.numero }}</td>
                    <td class="p-2">{{ p.valor_acordado | dinheiro }}</td>
                    <td class="p-2">{{ p.valor_pago | dinheiro }}</td>
                    <td class="p-2">{{ p.paga ? 'Paga' : 'Em aberto' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </section>
        }

        <section class="flex flex-col gap-2">
          <h2 class="text-lg font-semibold">Devoluções</h2>
          @if (e.devolucoes.length === 0) {
            <p class="text-muted-foreground text-sm">Nenhuma devolução registrada ainda.</p>
          } @else {
            <ul class="bg-card divide-y rounded-2xl border text-sm">
              @for (d of e.devolucoes; track d.id) {
                <li class="flex items-center justify-between p-3">
                  <span>{{ d.data }}</span>
                  <span class="font-semibold">{{ d.valor | dinheiro }}</span>
                </li>
              }
            </ul>
          }
        </section>

        @if (!e.finalizado && e.situacao !== 'quitado') {
          <section class="bg-card flex flex-col gap-3 rounded-2xl border p-4">
            <h2 class="text-lg font-semibold">Registrar devolução</h2>
            <div class="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <input hlmInput type="number" min="0.01" step="0.01" placeholder="Valor" [value]="valorDevolucao()" (input)="valorDevolucao.set($any($event.target).value)" />
              <input hlmInput type="date" [value]="dataDevolucao()" (input)="dataDevolucao.set($any($event.target).value)" />
              <button hlmBtn type="button" (click)="devolver()">Registrar</button>
            </div>
            @if (erroDevolucao(); as mensagem) {
              <p class="text-destructive text-sm" role="alert">{{ mensagem }}</p>
            }
          </section>
        }

        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          @if (!e.finalizado && e.situacao !== 'quitado') {
            <button hlmBtn variant="outline" type="button" (click)="confirmarFinalizar.set(true)">
              Finalizar sem quitação total
            </button>
          } @else {
            <span></span>
          }
          <button hlmBtn variant="destructive" type="button" (click)="confirmarExclusao.set(true)">
            Excluir empréstimo
          </button>
        </div>
      } @else if (!erro()) {
        <p class="text-muted-foreground text-sm" role="status">Carregando…</p>
      }
    </div>

    @if (confirmarFinalizar()) {
      <app-caixa-dialogo titulo="Finalizar empréstimo" (fechar)="confirmarFinalizar.set(false)">
        <p class="text-sm">
          O saldo pendente sai dos cálculos de "a receber"/"a pagar", mas o histórico continua aqui.
        </p>
        <div class="flex flex-col gap-2 sm:flex-row-reverse">
          <button hlmBtn type="button" (click)="finalizar()">Finalizar</button>
          <button hlmBtn variant="ghost" type="button" (click)="confirmarFinalizar.set(false)">Cancelar</button>
        </div>
      </app-caixa-dialogo>
    }
    @if (confirmarExclusao()) {
      <app-caixa-dialogo titulo="Excluir empréstimo" (fechar)="confirmarExclusao.set(false)">
        <p class="text-sm">O empréstimo some das suas listas e cálculos.</p>
        <div class="flex flex-col gap-2 sm:flex-row-reverse">
          <button hlmBtn variant="destructive" type="button" (click)="excluir()">Excluir</button>
          <button hlmBtn variant="ghost" type="button" (click)="confirmarExclusao.set(false)">Cancelar</button>
        </div>
      </app-caixa-dialogo>
    }
  `,
})
export class PaginaEmprestimoDetalhe {
  private readonly api = inject(ServicoEmprestimos);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id')!;
  protected readonly rotuloSituacao = ROTULO_SITUACAO;
  protected readonly emprestimo = signal<Emprestimo | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly valorDevolucao = signal('');
  protected readonly dataDevolucao = signal('');
  protected readonly erroDevolucao = signal<string | null>(null);
  protected readonly confirmarFinalizar = signal(false);
  protected readonly confirmarExclusao = signal(false);

  constructor() {
    this.carregar();
  }

  private carregar() {
    this.api.obter(this.id).subscribe({
      next: (e) => this.emprestimo.set(e),
      error: (erro) => this.erro.set(mensagemDaApi(erro, 'Empréstimo não encontrado.')),
    });
  }

  async devolver(): Promise<void> {
    const valor = Number(this.valorDevolucao());
    if (!valor || valor <= 0) {
      this.erroDevolucao.set('Informe um valor maior que zero.');
      return;
    }
    try {
      const e = await firstValueFrom(
        this.api.devolver(this.id, valor.toFixed(2), this.dataDevolucao() || undefined),
      );
      this.emprestimo.set(e);
      this.valorDevolucao.set('');
      this.erroDevolucao.set(null);
    } catch (erro) {
      this.erroDevolucao.set(mensagemDaApi(erro, 'Não foi possível registrar a devolução.'));
    }
  }

  async finalizar(): Promise<void> {
    try {
      const e = await firstValueFrom(this.api.finalizar(this.id));
      this.emprestimo.set(e);
      this.confirmarFinalizar.set(false);
    } catch (erro) {
      this.confirmarFinalizar.set(false);
      this.erro.set(mensagemDaApi(erro, 'Não foi possível finalizar.'));
    }
  }

  async excluir(): Promise<void> {
    try {
      await firstValueFrom(this.api.excluir(this.id));
      this.confirmarExclusao.set(false);
      await this.router.navigate(['/emprestimos']);
    } catch (erro) {
      this.confirmarExclusao.set(false);
      this.erro.set(mensagemDaApi(erro, 'Não foi possível excluir.'));
    }
  }

  protected voltar() {
    return this.router.navigate(['/emprestimos']);
  }
}
