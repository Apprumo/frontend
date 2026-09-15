import { Component } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';

import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';

@Component({
  selector: 'app-pagina-entrar',
  imports: [HlmButtonImports, HlmCardImports, PipeDinheiro],
  templateUrl: './pagina-entrar.html',
})
export class PaginaEntrar {
  readonly exemploValor = '10.50';
}
