import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { PipeDinheiro } from './pipe-dinheiro';

export type TipoGraficoFatias = 'pizza' | 'rosca' | 'meia_lua' | 'barras' | 'tabela';
export type EsquemaCores = 'tema' | 'vibrante' | 'suave' | 'personalizadas';

/** Uma fatia como a API devolve: valor e percentual já calculados. */
export type FatiaGrafico = { chave: string; nome: string; valor: string; percentual: string };

const TEMA = Array.from({ length: 7 }, (_, i) => `var(--apprumo-grafico-${i + 1})`);
const VIBRANTE = ['#2563eb', '#16a34a', '#f59e0b', '#db2777', '#7c3aed', '#0891b2', '#ea580c'];
const SUAVE = ['#93c5fd', '#86efac', '#fcd34d', '#f9a8d4', '#c4b5fd', '#67e8f9', '#fdba74'];

export function coresDoGrafico(esquema: EsquemaCores, personalizadas: string[] = []): string[] {
  if (esquema === 'vibrante') {
    return VIBRANTE;
  }
  if (esquema === 'suave') {
    return SUAVE;
  }
  if (esquema === 'personalizadas' && personalizadas.length > 0) {
    return personalizadas;
  }
  return TEMA;
}

const RAIO = 50;
const CENTRO = 60;

function ponto(angulo: number, raio: number): string {
  const rad = (angulo * Math.PI) / 180;
  return `${(CENTRO + raio * Math.cos(rad)).toFixed(3)} ${(CENTRO + raio * Math.sin(rad)).toFixed(3)}`;
}

/** Caminho de uma fatia entre dois ângulos (graus). Só geometria: o percentual vem da API. */
function fatia(inicio: number, fim: number, interno: number): string {
  const grande = fim - inicio > 180 ? 1 : 0;
  if (interno === 0) {
    return `M ${CENTRO} ${CENTRO} L ${ponto(inicio, RAIO)} A ${RAIO} ${RAIO} 0 ${grande} 1 ${ponto(fim, RAIO)} Z`;
  }
  return (
    `M ${ponto(inicio, RAIO)} A ${RAIO} ${RAIO} 0 ${grande} 1 ${ponto(fim, RAIO)} ` +
    `L ${ponto(fim, interno)} A ${interno} ${interno} 0 ${grande} 0 ${ponto(inicio, interno)} Z`
  );
}

/**
 * Gráfico de distribuição (pizza, rosca, meia-lua, barras ou tabela) com legenda.
 * Não calcula dinheiro: desenha os percentuais que a API mandou.
 */
@Component({
  selector: 'app-grafico-fatias',
  imports: [PipeDinheiro],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (fatias().length === 0) {
      <p class="text-muted-foreground text-sm">{{ vazio() }}</p>
    } @else {
      <div class="flex flex-col gap-4" [class.sm:flex-row]="circular()" [class.sm:items-center]="circular()">
        @if (circular()) {
          <svg
            [attr.viewBox]="tipo() === 'meia_lua' ? '0 0 120 66' : '0 0 120 120'"
            class="mx-auto w-full max-w-56 shrink-0"
            role="img"
            [attr.aria-label]="rotulo()"
          >
            @for (f of caminhos(); track f.chave) {
              <path [attr.d]="f.d" [attr.fill]="f.cor" class="stroke-card" stroke-width="1" />
            }
          </svg>
        }
        @if (tipo() === 'tabela') {
          <table class="w-full text-sm" [attr.aria-label]="rotulo()">
            <tbody class="divide-y">
              @for (f of linhas(); track f.chave) {
                <tr>
                  <td class="py-2"><span class="mr-2 inline-block size-3 rounded-full align-middle" [style.background]="f.cor"></span>{{ f.nome }}</td>
                  @if (mostrarValores()) {
                    <td class="apprumo-dinheiro py-2 text-right">{{ f.valor | dinheiro }}</td>
                  }
                  @if (mostrarPercentuais()) {
                    <td class="text-muted-foreground py-2 text-right">{{ f.percentual }}%</td>
                  }
                </tr>
              }
            </tbody>
          </table>
        } @else if (tipo() === 'barras') {
          <ul class="flex w-full flex-col gap-3" [attr.aria-label]="rotulo()">
            @for (f of linhas(); track f.chave) {
              <li class="flex flex-col gap-1 text-sm">
                <span class="flex justify-between gap-2">
                  <span>{{ f.nome }}</span>
                  <span class="text-muted-foreground">
                    @if (mostrarValores()) {
                      <span class="apprumo-dinheiro">{{ f.valor | dinheiro }}</span>
                    }
                    @if (mostrarPercentuais()) {
                      <span> {{ f.percentual }}%</span>
                    }
                  </span>
                </span>
                <span class="bg-muted block h-2 overflow-hidden rounded-full">
                  <span class="block h-full rounded-full" [style.width]="f.percentual + '%'" [style.background]="f.cor"></span>
                </span>
              </li>
            }
          </ul>
        } @else {
          <ul class="flex w-full flex-col gap-2 text-sm">
            @for (f of linhas(); track f.chave) {
              <li class="flex items-center justify-between gap-2">
                <span class="flex items-center gap-2">
                  <span class="inline-block size-3 shrink-0 rounded-full" [style.background]="f.cor"></span>
                  {{ f.nome }}
                </span>
                <span class="text-muted-foreground whitespace-nowrap">
                  @if (mostrarValores()) {
                    <span class="apprumo-dinheiro">{{ f.valor | dinheiro }}</span>
                  }
                  @if (mostrarPercentuais()) {
                    <span> {{ f.percentual }}%</span>
                  }
                </span>
              </li>
            }
          </ul>
        }
      </div>
    }
  `,
})
export class GraficoFatias {
  readonly fatias = input.required<FatiaGrafico[]>();
  readonly tipo = input<TipoGraficoFatias>('rosca');
  readonly cores = input<string[]>(TEMA);
  readonly mostrarValores = input(true);
  readonly mostrarPercentuais = input(true);
  readonly rotulo = input('Distribuição');
  readonly vazio = input('Nada para mostrar ainda.');

  protected readonly circular = computed(() =>
    ['pizza', 'rosca', 'meia_lua'].includes(this.tipo()),
  );

  protected readonly linhas = computed(() => {
    const cores = this.cores().length > 0 ? this.cores() : TEMA;
    return this.fatias().map((f, i) => ({ ...f, cor: cores[i % cores.length] }));
  });

  protected readonly caminhos = computed(() => {
    const meia = this.tipo() === 'meia_lua';
    const interno = this.tipo() === 'pizza' ? 0 : RAIO * 0.6;
    const total = meia ? 180 : 360;
    let angulo = meia ? 180 : -90;
    return this.linhas().map((f) => {
      // Uma fatia só não pode fechar o círculo inteiro num arco: fica um fio de folga.
      const varredura = Math.min((Number(f.percentual) / 100) * total, total - 0.01);
      const inicio = angulo;
      angulo += varredura;
      return { chave: f.chave, cor: f.cor, d: fatia(inicio, angulo, interno) };
    });
  });
}
