import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLandmark, lucidePlus, lucideSlidersHorizontal } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { firstValueFrom } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { coresDoGrafico, GraficoFatias } from '../../compartilhado/grafico-fatias';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { GraficoCarteira, ServicoPreferencias } from '../autenticacao/preferencias.service';
import { Ativo, Demonstrativo, ServicoInvestimento } from './investimentos.service';
import { classeResultado, ROTULO_TIPO_ATIVO } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

const GRAFICO_PADRAO: GraficoCarteira = {
  tipo: 'rosca',
  agrupar: 'tipo',
  cores: 'tema',
  cores_personalizadas: [],
  mostrar_valores: true,
  mostrar_percentuais: true,
};

const COR_INICIAL = '#2358C4';

/** J18–J20 — Carteira: demonstrativo (calculado pela API), gráfico e lista de ativos. */
@Component({
  selector: 'app-pagina-investimentos',
  imports: [AlertaErro, RouterLink, NgIcon, HlmButtonImports, PipeDinheiro, CaixaDialogo, GraficoFatias, IndicadorCarregamento],
  providers: [provideIcons({ lucideLandmark, lucidePlus, lucideSlidersHorizontal })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-investimentos.html',
})
export class PaginaInvestimentos {
  private readonly api = inject(ServicoInvestimento);
  private readonly preferencias = inject(ServicoPreferencias);

  protected readonly rotuloTipo = ROTULO_TIPO_ATIVO;
  protected readonly classeResultado = classeResultado;
  protected readonly tiposGrafico: { id: GraficoCarteira['tipo']; rotulo: string }[] = [
    { id: 'pizza', rotulo: 'Pizza' },
    { id: 'rosca', rotulo: 'Rosca' },
    { id: 'meia_lua', rotulo: 'Meia-lua' },
    { id: 'barras', rotulo: 'Barras' },
    { id: 'tabela', rotulo: 'Tabela' },
  ];
  protected readonly agrupamentos: { id: GraficoCarteira['agrupar']; rotulo: string }[] = [
    { id: 'tipo', rotulo: 'Tipo' },
    { id: 'ativo', rotulo: 'Ativo' },
    { id: 'instituicao', rotulo: 'Instituição' },
  ];
  protected readonly esquemas: { id: GraficoCarteira['cores']; rotulo: string }[] = [
    { id: 'tema', rotulo: 'Do tema' },
    { id: 'vibrante', rotulo: 'Vibrante' },
    { id: 'suave', rotulo: 'Suave' },
    { id: 'personalizadas', rotulo: 'Escolher cores' },
  ];

  protected readonly demonstrativo = signal<Demonstrativo | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly verEncerrados = signal(false);
  protected readonly encerrados = signal<Ativo[] | null>(null);

  protected readonly grafico = signal<GraficoCarteira>(GRAFICO_PADRAO);
  protected readonly editando = signal<GraficoCarteira | null>(null);
  protected readonly erroGrafico = signal<string | null>(null);

  protected readonly fatias = computed(() => {
    const d = this.demonstrativo();
    return d ? d.distribuicao[this.grafico().agrupar] : [];
  });
  protected readonly cores = computed(() =>
    coresDoGrafico(this.grafico().cores, this.grafico().cores_personalizadas),
  );
  protected readonly coresEditando = computed(() => {
    const g = this.editando();
    return g ? coresDoGrafico(g.cores, g.cores_personalizadas) : [];
  });

  constructor() {
    this.api.demonstrativo().subscribe({
      next: (d) => this.demonstrativo.set(d),
      error: (erro) => this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar a carteira.')),
    });
    this.preferencias.obterPainel().subscribe({
      next: (p) => this.grafico.set(p.grafico_carteira),
      error: () => undefined,
    });
  }

  protected alternarEncerrados(): void {
    this.verEncerrados.update((v) => !v);
    if (this.verEncerrados() && this.encerrados() === null) {
      this.api.listar('encerrado').subscribe({
        next: (r) => this.encerrados.set(r.investimentos),
        error: () => this.encerrados.set([]),
      });
    }
  }

  protected abrirPersonalizar(): void {
    this.erroGrafico.set(null);
    this.editando.set({ ...this.grafico(), cores_personalizadas: [...this.grafico().cores_personalizadas] });
  }

  protected mudar<K extends keyof GraficoCarteira>(campo: K, valor: GraficoCarteira[K]): void {
    this.editando.update((g) => (g ? { ...g, [campo]: valor } : g));
    if (campo === 'cores' && valor === 'personalizadas') {
      const g = this.editando();
      if (g && g.cores_personalizadas.length === 0) {
        this.mudar('cores_personalizadas', [COR_INICIAL]);
      }
    }
  }

  protected mudarCor(indice: number, cor: string): void {
    const g = this.editando();
    if (!g) {
      return;
    }
    const lista = [...g.cores_personalizadas];
    lista[indice] = cor.toUpperCase();
    this.mudar('cores_personalizadas', lista);
  }

  protected adicionarCor(): void {
    const g = this.editando();
    if (g && g.cores_personalizadas.length < 12) {
      this.mudar('cores_personalizadas', [...g.cores_personalizadas, COR_INICIAL]);
    }
  }

  protected removerCor(indice: number): void {
    const g = this.editando();
    if (g) {
      this.mudar(
        'cores_personalizadas',
        g.cores_personalizadas.filter((_, i) => i !== indice),
      );
    }
  }

  async salvarGrafico(): Promise<void> {
    const g = this.editando();
    if (!g) {
      return;
    }
    try {
      const salvo = await firstValueFrom(this.preferencias.salvarPainel({ grafico_carteira: g }));
      this.grafico.set(salvo.grafico_carteira);
      this.editando.set(null);
    } catch (erro) {
      this.erroGrafico.set(mensagemDaApi(erro, 'Não foi possível salvar o gráfico.'));
    }
  }
}
