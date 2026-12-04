import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { ServicoTema } from './nucleo/servico-tema';

@Component({
  selector: 'app-raiz',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // Aplica a aparência (cache do aparelho) desde a primeira tela, inclusive entrar e cadastro.
  private readonly tema = inject(ServicoTema);
}
