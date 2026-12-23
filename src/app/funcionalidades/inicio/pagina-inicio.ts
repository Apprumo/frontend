import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowDown,
  lucideArrowLeft,
  lucideArrowRight,
  lucideArrowUp,
  lucideBanknote,
  lucideCalendar,
  lucideChartLine,
  lucideCircleCheck,
  lucideCreditCard,
  lucideGripVertical,
  lucideLandmark,
  lucidePiggyBank,
  lucidePlus,
  lucideSlidersHorizontal,
  lucideUsers,
  lucideWallet,
} from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { firstValueFrom } from 'rxjs';

import { mesAtual, nomeDoMes } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { SeletorMes } from '../../compartilhado/seletor-mes';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import {
  GraficoCarteira,
  PreferenciaPainel,
  QuadrinhoResumo,
  QuadroPainel,
  ServicoPreferencias,
  TamanhoQuadro,
} from '../autenticacao/preferencias.service';
import {
  CLASSE_TAMANHO,
  ICONE_QUADRINHO,
  mover,
  NOME_QUADRINHO,
  NOME_QUADRO,
  painelPadrao,
  TAMANHOS,
  TIPOS_DO_QUADRO,
} from './painel-config';
import { Painel, ServicoPainel } from './painel.service';
import { QuadroPainelComponente } from './quadro-painel';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';

type Layout = Pick<PreferenciaPainel, 'quadros' | 'resumo'>;

/**
 * J10, J21 — Início como painel de quadros. Números de `GET /painel/`; layout da
 * preferência do painel (`/auth/usuario/painel/`), a mesma em qualquer aparelho.
 * No computador: grade de 6 colunas. No celular: destaque no topo, quadrinhos num
 * carrossel e um quadro por vez, por abas.
 */
@Component({
  selector: 'app-pagina-inicio',
  imports: [RouterLink, NgIcon, HlmButtonImports, PipeDinheiro, SeletorMes, QuadroPainelComponente, IndicadorCarregamento],
  providers: [
    provideIcons({
      lucideArrowDown,
      lucideArrowLeft,
      lucideArrowRight,
      lucideArrowUp,
      lucideBanknote,
      lucideCalendar,
      lucideChartLine,
      lucideCircleCheck,
      lucideCreditCard,
      lucideGripVertical,
      lucideLandmark,
      lucidePiggyBank,
      lucidePlus,
      lucideSlidersHorizontal,
      lucideUsers,
      lucideWallet,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-inicio.html',
})
export class PaginaInicio {
  private readonly api = inject(ServicoPainel);
  private readonly preferencias = inject(ServicoPreferencias);

  protected readonly nomeQuadro = NOME_QUADRO;
  protected readonly nomeQuadrinho = NOME_QUADRINHO;
  protected readonly iconeQuadrinho = ICONE_QUADRINHO;
  protected readonly tiposDoQuadro = TIPOS_DO_QUADRO;
  protected readonly tamanhos = TAMANHOS;
  protected readonly classeTamanho = CLASSE_TAMANHO;

  protected readonly mes = signal(mesAtual());
  protected readonly nomeMes = computed(() => nomeDoMes(this.mes()));
  protected readonly painel = signal<Painel | null>(null);
  protected readonly erro = signal<string | null>(null);

  protected readonly layout = signal<Layout>(painelPadrao());
  protected readonly grafico = signal<GraficoCarteira | null>(null);
  /** Cópia em edição; só vai para a API ao concluir. */
  protected readonly rascunho = signal<Layout | null>(null);
  protected readonly erroLayout = signal<string | null>(null);
  protected readonly salvando = signal(false);
  private arrastando: string | null = null;

  protected readonly editando = computed(() => this.rascunho() !== null);
  protected readonly exibido = computed(() => this.rascunho() ?? this.layout());
  protected readonly visiveis = computed(() => this.exibido().quadros.filter((q) => q.visivel));
  protected readonly ocultos = computed(() => this.exibido().quadros.filter((q) => !q.visivel));

  /** Mês sem nada lançado: a API manda zero em rendas e despesas (comparação de texto). */
  protected readonly vazio = computed(() => {
    const r = this.painel()?.resumo;
    return !!r && r.rendas === '0.00' && r.despesas === '0.00';
  });

  // Celular
  protected readonly destaque = computed(
    () => this.exibido().resumo.find((q) => q.visivel && q.destaque) ?? null,
  );
  protected readonly resumoVisivel = computed(
    () => this.visiveis().find((q) => q.id === 'resumo') ?? null,
  );
  protected readonly abasCelular = computed(() => this.visiveis().filter((q) => q.id !== 'resumo'));
  protected readonly abaCelular = signal<QuadroPainel['id'] | null>(null);
  protected readonly quadroCelular = computed(() => {
    const abas = this.abasCelular();
    return abas.find((q) => q.id === this.abaCelular()) ?? abas[0] ?? null;
  });

  constructor() {
    effect(() => {
      const mes = this.mes();
      untracked(() => this.carregar(mes));
    });

    // Preferência do painel já em cache: nada mudou desde a última busca (um
    // PATCH em qualquer tela já teria invalidado — ver interceptor-invalidar-
    // painel.ts), então não tem por que chamar a API nessa troca de tela.
    const prefsEmCache = this.preferencias.ultimoPainelCache();
    if (prefsEmCache) {
      this.layout.set({ quadros: prefsEmCache.quadros, resumo: prefsEmCache.resumo });
      this.grafico.set(prefsEmCache.grafico_carteira);
      return;
    }
    this.preferencias.obterPainel().subscribe({
      next: (p) => {
        this.layout.set({ quadros: p.quadros, resumo: p.resumo });
        this.grafico.set(p.grafico_carteira);
      },
      error: () => undefined, // sem preferência, fica o padrão
    });
  }

  private carregar(mes: string): void {
    this.erro.set(null);
    // Painel em cache pra este mês: nada mudou desde a última busca (qualquer
    // alteração em qualquer tela já invalida o cache sozinha — ver
    // interceptor-invalidar-painel.ts), então mostra e para por aqui, sem
    // chamar a API de novo à toa a cada troca de tela.
    const emCache = this.api.ultimoCache(mes);
    if (emCache) {
      this.painel.set(emCache);
      return;
    }
    this.api.obter(mes).subscribe({
      next: (painel) => this.painel.set(painel),
      error: (erro) => {
        this.painel.set(null);
        this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar o painel.'));
      },
    });
  }

  protected tomDestaque(valor: string | null): boolean {
    return !!valor && valor.trim().startsWith('-');
  }

  // ---- Personalizar ----

  protected personalizar(): void {
    this.erroLayout.set(null);
    this.rascunho.set(structuredClone(this.layout()));
  }

  protected cancelar(): void {
    this.rascunho.set(null);
  }

  protected restaurar(): void {
    this.rascunho.set(painelPadrao());
  }

  async concluir(): Promise<void> {
    const rascunho = this.rascunho();
    if (!rascunho) {
      return;
    }
    this.salvando.set(true);
    try {
      const salvo = await firstValueFrom(this.preferencias.salvarPainel(rascunho));
      this.layout.set({ quadros: salvo.quadros, resumo: salvo.resumo });
      this.rascunho.set(null);
    } catch (erro) {
      this.erroLayout.set(mensagemDaApi(erro, 'Não foi possível salvar o painel.'));
    } finally {
      this.salvando.set(false);
    }
  }

  private mudarQuadros(mudanca: (quadros: QuadroPainel[]) => QuadroPainel[]): void {
    this.rascunho.update((r) => (r ? { ...r, quadros: mudanca(r.quadros) } : r));
  }

  private mudarResumo(mudanca: (resumo: QuadrinhoResumo[]) => QuadrinhoResumo[]): void {
    this.rascunho.update((r) => (r ? { ...r, resumo: mudanca(r.resumo) } : r));
  }

  protected alterarQuadro(id: QuadroPainel['id'], campos: Partial<QuadroPainel>): void {
    this.mudarQuadros((quadros) => quadros.map((q) => (q.id === id ? { ...q, ...campos } : q)));
  }

  /** Trocar o tipo leva ao primeiro modelo dele (combinação sempre válida). */
  protected mudarTipo(quadro: QuadroPainel, tipo: string): void {
    const opcao = TIPOS_DO_QUADRO[quadro.id].find((t) => t.id === tipo);
    if (opcao) {
      this.alterarQuadro(quadro.id, { tipo, modelo: opcao.modelos[0].id });
    }
  }

  protected modelosDe(quadro: QuadroPainel) {
    return TIPOS_DO_QUADRO[quadro.id].find((t) => t.id === quadro.tipo)?.modelos ?? [];
  }

  protected mudarTamanho(id: QuadroPainel['id'], valor: string): void {
    this.alterarQuadro(id, { tamanho: Number(valor) as TamanhoQuadro });
  }

  /** Anda entre os visíveis (← → ou ↑ ↓); os ocultos ficam onde estão. */
  protected moverQuadro(id: QuadroPainel['id'], direcao: -1 | 1): void {
    this.mudarQuadros((quadros) => {
      const visiveis = quadros.filter((q) => q.visivel);
      const vizinho = visiveis[visiveis.findIndex((q) => q.id === id) + direcao];
      if (!vizinho) {
        return quadros;
      }
      return mover(
        quadros,
        quadros.findIndex((q) => q.id === id),
        quadros.findIndex((q) => q.id === vizinho.id),
      );
    });
  }

  protected arrastar(id: string): void {
    this.arrastando = id;
  }

  protected permitirSoltar(evento: DragEvent): void {
    if (this.arrastando) {
      evento.preventDefault();
    }
  }

  protected soltar(evento: DragEvent, alvo: QuadroPainel['id']): void {
    evento.preventDefault();
    const origem = this.arrastando;
    this.arrastando = null;
    if (!origem || origem === alvo) {
      return;
    }
    this.mudarQuadros((quadros) =>
      mover(
        quadros,
        quadros.findIndex((q) => q.id === origem),
        quadros.findIndex((q) => q.id === alvo),
      ),
    );
  }

  protected alterarQuadrinho(id: QuadrinhoResumo['id'], campos: Partial<QuadrinhoResumo>): void {
    this.mudarResumo((resumo) => resumo.map((q) => (q.id === id ? { ...q, ...campos } : q)));
  }

  /** No máximo um destaque (§14.5): marcar um desmarca o outro. */
  protected marcarDestaque(id: QuadrinhoResumo['id']): void {
    this.mudarResumo((resumo) =>
      resumo.map((q) => ({ ...q, destaque: q.id === id ? !q.destaque : false })),
    );
  }

  protected moverQuadrinho(indice: number, direcao: -1 | 1): void {
    this.mudarResumo((resumo) => mover(resumo, indice, indice + direcao));
  }
}
