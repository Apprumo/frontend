import { ChangeDetectionStrategy, Component, computed, model } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { mesAtual, nomeDoMes, somarMeses } from './mes';

@Component({
  selector: 'app-seletor-mes',
  imports: [NgIcon, HlmButtonImports],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bg-card flex items-center gap-1 rounded-full border p-1" role="group" aria-label="Mês">
      <button hlmBtn variant="ghost" size="icon-sm" type="button" aria-label="Mês anterior" (click)="mudar(-1)">
        <ng-icon name="lucideChevronLeft" />
      </button>
      <span class="min-w-36 text-center text-sm font-medium first-letter:uppercase" aria-live="polite">
        {{ rotulo() }}
      </span>
      <button hlmBtn variant="ghost" size="icon-sm" type="button" aria-label="Próximo mês" (click)="mudar(1)">
        <ng-icon name="lucideChevronRight" />
      </button>
      @if (mes() !== atual) {
        <button hlmBtn variant="ghost" size="sm" type="button" (click)="mes.set(atual)">Hoje</button>
      }
    </div>
  `,
})
export class SeletorMes {
  readonly mes = model.required<string>();
  protected readonly atual = mesAtual();
  protected readonly rotulo = computed(() => nomeDoMes(this.mes()));

  mudar(quantidade: number): void {
    this.mes.set(somarMeses(this.mes(), quantidade));
  }
}
