import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';

/**
 * Alerta de erro geral / regra de negócio — não específico de um campo
 * (ex.: "e-mail já cadastrado", "não foi possível salvar"). Fica no topo do
 * formulário ou da tela, antes dos campos. Erro de campo já é mostrado pelo
 * Spartan Field (`hlm-field-error`, borda vermelha no input) — não duplicar
 * aqui a mesma mensagem.
 */
@Component({
  selector: 'app-alerta-erro',
  imports: [NgIcon, HlmAlertImports],
  providers: [provideIcons({ lucideTriangleAlert })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div hlmAlert variant="destructive">
      <ng-icon name="lucideTriangleAlert" size="18" />
      <p hlmAlertDescription>{{ mensagem() }}</p>
    </div>
  `,
})
export class AlertaErro {
  /** Mensagem a mostrar. A tela só renderiza este componente quando houver erro (`@if`). */
  readonly mensagem = input.required<string>();
}
