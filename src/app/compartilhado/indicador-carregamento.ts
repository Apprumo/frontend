import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

/**
 * Animação padrão de carregamento (spinner), sem texto na tela — usar no lugar
 * de qualquer "Carregando…" enquanto os dados da API ainda não chegaram.
 * `rotulo` é só para leitor de tela (aria-label do spinner).
 */
@Component({
  selector: 'app-carregando',
  imports: [HlmSpinnerImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex items-center justify-center py-8' },
  template: `<hlm-spinner class="text-muted-foreground size-6" [aria-label]="rotulo()" />`,
})
export class IndicadorCarregamento {
  readonly rotulo = input('Carregando');
}
