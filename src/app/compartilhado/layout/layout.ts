import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSidebarImports, HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { filter } from 'rxjs';

import { ServicoAutenticacao } from '../../funcionalidades/autenticacao/autenticacao.service';
import { ServicoPreferencias } from '../../funcionalidades/autenticacao/preferencias.service';
import { Notificacao, ServicoNotificacoes } from '../../funcionalidades/notificacoes/notificacoes.service';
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
  private readonly notificacoesApi = inject(ServicoNotificacoes);
  private readonly tema = inject(ServicoTema);
  private readonly router = inject(Router);
  protected readonly barraLateral = inject(HlmSidebarService);

  protected readonly itensMvp = itensNavMvp;
  protected readonly itensFuturos = itensNavFuturos;
  protected readonly abas = abasCelular;
  protected readonly atalhos = atalhosNovo;

  protected readonly nome = signal('');
  protected readonly email = signal('');
  protected readonly foto = signal<string | null>(null);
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

  protected readonly notificacoes = signal<Notificacao[]>([]);
  protected readonly naoLidas = signal(0);
  protected readonly notificacoesAbertas = signal(false);

  constructor() {
    this.api.consultarUsuario().subscribe({
      next: (usuario) => {
        this.nome.set(usuario.nome);
        this.email.set(usuario.email);
        this.foto.set(usuario.foto);
      },
      error: () => this.nome.set(''),
    });
    // A aparência da conta vale em qualquer aparelho; o cache local só abre mais rápido.
    this.preferencias.obterAparencia().subscribe({
      next: (aparencia) => this.tema.definirSalva(aparencia),
      error: () => undefined,
    });
    this.carregarNotificacoes();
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
    this.notificacoesAbertas.set(false);
    this.perfilAberto.set(true);
  }

  abrirNovo(): void {
    this.perfilAberto.set(false);
    this.notificacoesAbertas.set(false);
    this.novoAberto.set(true);
  }

  alternarNotificacoes(): void {
    this.perfilAberto.set(false);
    this.novoAberto.set(false);
    const abrindo = !this.notificacoesAbertas();
    this.notificacoesAbertas.set(abrindo);
    if (abrindo) {
      this.carregarNotificacoes();
    }
  }

  fecharPaineis(): void {
    this.perfilAberto.set(false);
    this.novoAberto.set(false);
    this.notificacoesAbertas.set(false);
  }

  abrirNotificacao(notificacao: Notificacao): void {
    if (!notificacao.lida) {
      this.notificacoesApi.ler(notificacao.id).subscribe({ error: () => undefined });
      this.notificacoes.update((lista) =>
        lista.map((n) => (n.id === notificacao.id ? { ...n, lida: true } : n)),
      );
      this.naoLidas.update((n) => Math.max(0, n - 1));
    }
    this.fecharPaineis();
    if (notificacao.rota) {
      void this.router.navigate([notificacao.rota]);
    }
  }

  marcarTodasLidas(): void {
    if (this.naoLidas() === 0) {
      return;
    }
    this.notificacoesApi.lerTodas().subscribe({ error: () => undefined });
    this.notificacoes.update((lista) => lista.map((n) => ({ ...n, lida: true })));
    this.naoLidas.set(0);
  }

  private carregarNotificacoes(): void {
    this.notificacoesApi.listar().subscribe({
      next: ({ notificacoes, nao_lidas }) => {
        this.notificacoes.set(notificacoes);
        this.naoLidas.set(nao_lidas);
      },
      error: () => undefined,
    });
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
