import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/**
 * Janela modal simples: fundo escurecido, título e conteúdo projetado (texto e botões).
 * Fecha com Esc ou clicando fora. No celular encosta embaixo; no computador fica no centro.
 */
@Component({
  selector: 'app-caixa-dialogo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'fechar.emit()' },
  template: `
    <div class="fixed inset-0 z-[60] bg-(--apprumo-sobreposicao)" (click)="fechar.emit()"></div>
    <section
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="titulo()"
      class="bg-card text-card-foreground fixed inset-x-0 bottom-0 z-[60] flex max-h-[90dvh] flex-col gap-3 overflow-y-auto rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-xl md:inset-x-auto md:top-1/2 md:left-1/2 md:bottom-auto md:w-full md:max-w-md md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl"
    >
      <h2 class="text-lg font-semibold">{{ titulo() }}</h2>
      <ng-content />
    </section>
  `,
})
export class CaixaDialogo {
  readonly titulo = input.required<string>();
  readonly fechar = output<void>();
}
