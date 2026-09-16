import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LayoutAutenticacao } from './layout-autenticacao';

@Component({
  selector: 'app-pagina-recuperar-enviado',
  imports: [RouterLink, LayoutAutenticacao],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-recuperar-enviado.html',
})
export class PaginaRecuperarEnviado {}
