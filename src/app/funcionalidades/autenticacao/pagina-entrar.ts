import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';

@Component({
  selector: 'app-pagina-entrar',
  imports: [MatButtonModule, MatCardModule, PipeDinheiro],
  templateUrl: './pagina-entrar.html',
  styleUrl: './pagina-entrar.css',
})
export class PaginaEntrar {
  readonly exemploValor = '10.50';
}
