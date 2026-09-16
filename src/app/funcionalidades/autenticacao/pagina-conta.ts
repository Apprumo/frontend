import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { ServicoAutenticacao } from '../autenticacao/autenticacao.service';

@Component({
  selector: 'app-pagina-conta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-conta.html',
})
export class PaginaConta {
  private readonly api = inject(ServicoAutenticacao);

  protected readonly nome = signal('');
  protected readonly email = signal('');

  constructor() {
    this.api.consultarUsuario().subscribe({
      next: (usuario) => {
        this.nome.set(usuario.nome);
        this.email.set(usuario.email);
      },
    });
  }
}
