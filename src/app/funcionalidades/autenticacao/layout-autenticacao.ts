import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-layout-autenticacao',
  imports: [RouterLink],
  templateUrl: './layout-autenticacao.html',
})
export class LayoutAutenticacao {
  protected readonly anoAtual = new Date().getFullYear();
}
