import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';

import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { FORMAS_NO_CARTAO, PADRAO_VALOR, valorParaApi, valorParaCampo } from '../financeiro/rotulos';
import { Amigo, FormaDivisao, PedidoCompartilhamento, ServicoAmigos, SimulacaoDivisao } from './amigos.service';
import { OPCOES_DIVISAO } from './rotulos';

/**
 * J27 — "Despesa compartilhada": com quem e como dividir. As partes vêm de
 * `POST /despesas/simular-divisao/`; o componente não divide nada.
 * Usado no formulário de despesa e no "Corrigir" da importação.
 */
@Component({
  selector: 'app-divisao-compartilhada',
  imports: [RouterLink, HlmButtonImports, HlmInputImports, PipeDinheiro],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset class="flex flex-col gap-3 rounded-2xl border p-3">
      <label class="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" class="accent-primary size-4" [checked]="ligado()" (change)="alternar($any($event.target).checked)" />
        Despesa compartilhada
      </label>
      @if (ligado()) {
        @if (amigos() === null) {
          <p class="text-muted-foreground text-sm" role="status">Carregando amigos…</p>
        } @else if (amigos()!.length === 0) {
          <p class="text-muted-foreground text-sm">
            Você ainda não tem amigos no Apprumo.
            <a hlmBtn variant="outline" size="sm" routerLink="/amigos" class="ml-1">Adicionar amigo</a>
          </p>
        } @else {
          <div class="flex flex-col gap-1">
            <span class="text-sm font-medium">Com quem?</span>
            <div class="flex flex-wrap gap-2">
              @for (a of amigos(); track a.id) {
                <button hlmBtn size="sm" type="button" [variant]="escolhido(a.id) ? 'default' : 'outline'" [attr.aria-pressed]="escolhido(a.id)" (click)="alternarAmigo(a.id)">
                  {{ a.nome }}
                </button>
              }
            </div>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-sm font-medium">Como dividir?</span>
            <div class="flex flex-wrap gap-2">
              @for (o of opcoes(); track o.id) {
                <button hlmBtn size="sm" type="button" [variant]="pedido()?.divisao === o.id ? 'default' : 'outline'" [attr.aria-pressed]="pedido()?.divisao === o.id" (click)="mudarDivisao(o.id)">
                  {{ o.rotulo }}
                </button>
              }
            </div>
          </div>
          @if (pedido()?.divisao === 'valor') {
            <div class="flex flex-col gap-2">
              @for (a of selecionados(); track a.id) {
                <label class="flex items-center justify-between gap-2 text-sm">
                  Parte de {{ a.nome }} (R$)
                  <input hlmInput class="apprumo-dinheiro w-32 text-right" inputmode="decimal" placeholder="0,00" [value]="partesDigitadas()[a.id] ?? ''" (input)="mudarParte(a.id, $any($event.target).value)" />
                </label>
              }
            </div>
          }
          @if (simulacao(); as s) {
            <table class="w-full text-sm" aria-label="Partes da divisão">
              <tbody class="divide-y">
                <tr>
                  <td class="py-1.5">Você <span class="text-muted-foreground text-xs">(a sua parte)</span></td>
                  <td class="apprumo-dinheiro py-1.5 text-right font-medium">{{ s.sua_parte | dinheiro }}</td>
                </tr>
                @for (p of s.partes; track p.amigo.id) {
                  <tr>
                    <td class="py-1.5">{{ p.amigo.nome }} <span class="text-muted-foreground text-xs">(vai te dever)</span></td>
                    <td class="py-1.5 text-right">
                      @if (pedido()?.divisao === 'renda') {
                        {{ p.percentual }}%
                      } @else {
                        <span class="apprumo-dinheiro">{{ p.valor | dinheiro }}</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
            <p class="text-muted-foreground text-xs">
              {{ nomesSelecionados() }} recebe o pedido. Até reconhecer, a despesa conta inteira para você.
            </p>
          }
          @if (erro(); as mensagem) {
            <p class="text-destructive text-sm" role="alert">{{ mensagem }}</p>
          }
        }
      }
    </fieldset>
  `,
})
export class DivisaoCompartilhada {
  private readonly api = inject(ServicoAmigos);

  /** Valor como o usuário digitou (ex.: "100,00"). */
  readonly valor = input('');
  readonly data = input('');
  readonly formaPagamento = input('a_vista');
  readonly pedido = model<PedidoCompartilhamento | null>(null);

  protected readonly amigos = signal<Amigo[] | null>(null);
  protected readonly partesDigitadas = signal<Record<string, string>>({});
  protected readonly simulacao = signal<SimulacaoDivisao | null>(null);
  protected readonly erro = signal<string | null>(null);

  protected readonly ligado = computed(() => this.pedido() !== null);
  protected readonly opcoes = computed(() =>
    OPCOES_DIVISAO.filter(
      (o) => !o.soCartao || FORMAS_NO_CARTAO.includes(this.formaPagamento() as never),
    ),
  );
  protected readonly selecionados = computed(() => {
    const ids = this.pedido()?.amigos ?? [];
    return (this.amigos() ?? []).filter((a) => ids.includes(a.id));
  });
  protected readonly nomesSelecionados = computed(() =>
    this.selecionados()
      .map((a) => a.nome.split(' ')[0])
      .join(' e '),
  );

  constructor() {
    effect(() => {
      if (this.ligado() && this.amigos() === null) {
        this.api.listar().subscribe({
          next: (r) => this.amigos.set(r.amigos),
          error: () => this.amigos.set([]),
        });
      }
    });
    // Partes já salvas (edição) aparecem nos campos. Só roda com partes de verdade: um
    // objeto vazio (ex.: ao trocar para "valor" numa despesa nova) não pode dar `set`, senão
    // o efeito lê e escreve o mesmo signal em loop e trava a aba (sem nenhuma chamada à API).
    effect(() => {
      const partes = this.pedido()?.partes;
      if (partes && Object.keys(partes).length > 0 && Object.keys(this.partesDigitadas()).length === 0) {
        this.partesDigitadas.set(
          Object.fromEntries(Object.entries(partes).map(([id, v]) => [id, valorParaCampo(v)])),
        );
      }
    });
    effect((limpar) => {
      const pedido = this.pedido();
      const texto = this.valor().trim();
      this.erro.set(null);
      if (!pedido || pedido.amigos.length === 0 || !PADRAO_VALOR.test(texto) || !this.data()) {
        this.simulacao.set(null);
        return;
      }
      const inscricao = this.api
        .simular(valorParaApi(texto), this.data(), this.formaPagamento(), pedido)
        .subscribe({
          next: (s) => this.simulacao.set(s),
          error: (erro) => {
            this.simulacao.set(null);
            this.erro.set(mensagemDaApi(erro, 'Não foi possível calcular a divisão.'));
          },
        });
      limpar(() => inscricao.unsubscribe());
    });
  }

  protected alternar(ligar: boolean): void {
    this.pedido.set(ligar ? { divisao: 'igual', amigos: [] } : null);
  }

  protected escolhido(id: string): boolean {
    return this.pedido()?.amigos.includes(id) ?? false;
  }

  protected alternarAmigo(id: string): void {
    const atual = this.pedido();
    if (!atual) {
      return;
    }
    const amigos = atual.amigos.includes(id)
      ? atual.amigos.filter((a) => a !== id)
      : [...atual.amigos, id];
    this.pedido.set({ ...atual, amigos });
  }

  protected mudarDivisao(divisao: FormaDivisao): void {
    const atual = this.pedido();
    if (atual) {
      this.pedido.set({ ...atual, divisao, partes: divisao === 'valor' ? this.partesParaApi() : undefined });
    }
  }

  protected mudarParte(id: string, texto: string): void {
    this.partesDigitadas.update((p) => ({ ...p, [id]: texto }));
    const atual = this.pedido();
    if (atual) {
      this.pedido.set({ ...atual, partes: this.partesParaApi() });
    }
  }

  private partesParaApi(): Record<string, string> {
    return Object.fromEntries(
      Object.entries(this.partesDigitadas())
        .filter(([, texto]) => PADRAO_VALOR.test(texto.trim()))
        .map(([id, texto]) => [id, valorParaApi(texto)]),
    );
  }
}
