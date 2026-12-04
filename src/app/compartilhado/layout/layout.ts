import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSidebarImports, HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { filter } from 'rxjs';

import { ServicoAutenticacao } from '../../funcionalidades/autenticacao/autenticacao.service';
import { ServicoPreferencias } from '../../funcionalidades/autenticacao/preferencias.service';
import { ServicoTema } from '../../nucleo/servico-tema';
import { abasCelular, atalhosNovo, iconesNav, itensNavFuturos, itensNavMvp, NgIcon } from './nav';

/**
 * Casca das telas autenticadas.
 * - Computador: barra lateral com os módulos; foto do perfil no topo direito.
 * - Celular: ☰ no topo esquerdo abre os módulos; foto abre o painel do perfil (configurações);
 *   abas embaixo com o + no meio, que abre a folha de "novo".
 */
@Component({
  selector: 'app-layout',
  imports: [HlmSidebarImports, HlmButtonImports, NgIcon, RouterLink, RouterLinkActive, RouterOutlet],
  providers: [iconesNav],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
    '(document:keydown.escape)': 'fecharPaineis()',
  },
  templateUrl: './layout.html',
})
export class LayoutApp {
  private readonly api = inject(ServicoAutenticacao);
  private readonly preferencias = inject(ServicoPreferencias);
  private readonly tema = inject(ServicoTema);
  private readonly router = inject(Router);
  protected readonly barraLateral = inject(HlmSidebarService);

  protected readonly itensMvp = itensNavMvp;
  protected readonly itensFuturos = itensNavFuturos;
  protected readonly abas = abasCelular;
  protected readonly atalhos = atalhosNovo;

  protected readonly nome = signal('');
  protected readonly email = signal('');
  protected readonly iniciais = computed(() =>
    this.nome()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0]?.toUpperCase() ?? '')
      .join(''),
  );
  protected readonly perfilAberto = signal(false);
  protected readonly novoAberto = signal(false);

  constructor() {
    this.api.consultarUsuario().subscribe({
      next: (usuario) => {
        this.nome.set(usuario.nome);
        this.email.set(usuario.email);
      },
      error: () => this.nome.set(''),
    });
    // A aparência da conta vale em qualquer aparelho; o cache local só abre mais rápido.
    this.preferencias.obterAparencia().subscribe({
      next: (aparencia) => this.tema.definirSalva(aparencia),
      error: () => undefined,
    });
    this.router.events
      .pipe(
        filter((evento) => evento instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.fecharPaineis();
        this.barraLateral.setOpenMobile(false);
      });
  }

  abrirPerfil(): void {
    this.novoAberto.set(false);
    this.perfilAberto.set(true);
  }

  abrirNovo(): void {
    this.perfilAberto.set(false);
    this.novoAberto.set(true);
  }

  fecharPaineis(): void {
    this.perfilAberto.set(false);
    this.novoAberto.set(false);
  }

  sair(): void {
    this.fecharPaineis();
    const terminar = () => {
      this.tema.esquecer();
      void this.router.navigate(['/entrar']);
    };
    this.api.sair().subscribe({ next: terminar, error: terminar });
  }
}
