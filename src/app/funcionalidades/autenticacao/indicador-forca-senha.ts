import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { nivelSenha, ROTULO_NIVEL_SENHA, type NivelSenha } from './regras-senha';

@Component({
  selector: 'app-indicador-forca-senha',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './indicador-forca-senha.html',
})
export class IndicadorForcaSenha {
  readonly senha = input.required<string>();

  protected readonly nivel = computed(() => nivelSenha(this.senha()));
  protected readonly rotulo = computed(() => {
    const nivel = this.nivel();
    return nivel === 'vazia' ? '' : ROTULO_NIVEL_SENHA[nivel];
  });
  protected readonly preenchidos = computed(() => {
    const mapa: Record<NivelSenha, number> = { vazia: 0, fraca: 1, boa: 2, forte: 3 };
    return mapa[this.nivel()];
  });
  protected readonly cor = computed(() => {
    const nivel = this.nivel();
    if (nivel === 'fraca') {
      return 'var(--apprumo-cor-senha-fraca)';
    }
    if (nivel === 'boa') {
      return 'var(--apprumo-cor-senha-boa)';
    }
    if (nivel === 'forte') {
      return 'var(--apprumo-cor-senha-forte)';
    }
    return 'var(--muted)';
  });

  protected segmentoAtivo(indice: number): boolean {
    return indice < this.preenchidos();
  }
}
