import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';

import { ServicoAutenticacao } from '../../funcionalidades/autenticacao/autenticacao.service';
import { iconesNav, itensNavFuturos, itensNavMvp, NgIcon } from './nav';

@Component({
  selector: 'app-layout',
  imports: [HlmSidebarImports, NgIcon, RouterLink, RouterLinkActive, RouterOutlet],
  providers: [iconesNav],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block [--header-height:--spacing(14)]',
  },
  templateUrl: './layout.html',
})
export class LayoutApp {
  private readonly api = inject(ServicoAutenticacao);
  private readonly router = inject(Router);

  protected readonly itensMvp = itensNavMvp;
  protected readonly itensFuturos = itensNavFuturos;
  protected readonly nome = signal('');

  constructor() {
    this.api.consultarUsuario().subscribe({
      next: (usuario) => this.nome.set(usuario.nome),
      error: () => this.nome.set(''),
    });
  }

  sair(): void {
    this.api.sair().subscribe({
      next: () => void this.router.navigate(['/entrar']),
      error: () => void this.router.navigate(['/entrar']),
    });
  }
}
