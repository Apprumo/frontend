import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBanknote,
  lucideCalendar,
  lucideChartLine,
  lucideCircleCheck,
  lucideCreditCard,
  lucideLandmark,
  lucidePiggyBank,
  lucideUsers,
  lucideWallet,
} from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { coresDoGrafico, FatiaGrafico, GraficoFatias, TipoGraficoFatias } from '../../compartilhado/grafico-fatias';
import { diaEMes } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { GraficoCarteira, QuadrinhoResumo, QuadroPainel } from '../autenticacao/preferencias.service';
import { CLASSE_SITUACAO_FATURA, ROTULO_SITUACAO_FATURA } from '../cartoes/rotulos';
import { CLASSE_SITUACAO, ROTULO_SITUACAO } from '../financeiro/rotulos';
import { ICONE_QUADRINHO, NOME_QUADRINHO, NOME_QUADRO } from './painel-config';
import { NumerosResumo, Painel } from './painel.service';

const LARGURA = 300;
const ALTURA = 120;
const BASE = 104;

const TEMA = Array.from({ length: 7 }, (_, i) => `var(--apprumo-grafico-${i + 1})`);

function mesAbreviado(mes: string): string {
  const [ano, numero] = mes.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { month: 'short' })
    .format(new Date(ano, numero - 1, 1))
    .replace('.', '');
}

/**
 * Conteúdo de um quadro do início (§14.5), no tipo e modelo escolhidos.
 * Os números vêm prontos de `GET /painel/`; aqui só a forma de desenhar.
 */
@Component({
  selector: 'app-quadro-painel',
  imports: [RouterLink, NgIcon, HlmButtonImports, PipeDinheiro, GraficoFatias],
  providers: [
    provideIcons({
      lucideBanknote,
      lucideCalendar,
      lucideChartLine,
      lucideCircleCheck,
      lucideCreditCard,
      lucideLandmark,
      lucidePiggyBank,
      lucideUsers,
      lucideWallet,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './quadro-painel.html',
})
export class QuadroPainelComponente {
  readonly quadro = input.required<QuadroPainel>();
  readonly painel = input.required<Painel>();
  readonly resumo = input<QuadrinhoResumo[]>([]);
  readonly grafico = input<GraficoCarteira | null>(null);
  /** No celular o destaque já aparece no topo; o resumo mostra só os outros. */
  readonly semDestaque = input(false);

  protected readonly nomeQuadro = NOME_QUADRO;
  protected readonly iconeQuadrinho = ICONE_QUADRINHO;
  protected readonly diaEMes = diaEMes;
  protected readonly rotuloSituacao = ROTULO_SITUACAO;
  protected readonly classeSituacao = CLASSE_SITUACAO;
  protected readonly rotuloFatura = ROTULO_SITUACAO_FATURA;
  protected readonly classeFatura = CLASSE_SITUACAO_FATURA;
  protected readonly tema = TEMA;
  protected readonly largura = LARGURA;
  protected readonly altura = ALTURA;
  protected readonly base = BASE;

  protected readonly valores = computed(() => this.quadro().mostrar_valores);

  protected readonly quadrinhos = computed(() => {
    const numeros = this.painel().resumo;
    return this.resumo()
      .filter((q) => q.visivel && !(this.semDestaque() && q.destaque))
      .map((q) => ({
        ...q,
        rotulo: NOME_QUADRINHO[q.id],
        valor: numeros[q.id as keyof NumerosResumo],
        tom: this.tom(q.id, numeros[q.id as keyof NumerosResumo]),
      }));
  });

  protected readonly fatiasCategorias = computed<FatiaGrafico[]>(() =>
    this.painel().categorias.map((c) => ({
      chave: c.categoria.id,
      nome: c.categoria.nome,
      valor: c.total,
      percentual: c.percentual,
    })),
  );

  protected readonly fatiasCarteira = computed<FatiaGrafico[]>(() => {
    const agrupar = this.grafico()?.agrupar ?? 'tipo';
    return this.painel().carteira.distribuicao[agrupar];
  });

  protected readonly coresCarteira = computed(() => {
    const g = this.grafico();
    return g ? coresDoGrafico(g.cores, g.cores_personalizadas) : TEMA;
  });

  /** Categorias e carteira usam o mesmo desenho de fatias (barras, pizza ou tabela). */
  protected readonly fatias = computed(() =>
    this.quadro().id === 'carteira' ? this.fatiasCarteira() : this.fatiasCategorias(),
  );
  protected readonly cores = computed(() =>
    this.quadro().id === 'carteira' ? this.coresCarteira() : TEMA,
  );
  protected readonly linhasFatias = computed(() => {
    const cores = this.cores();
    return this.fatias().map((f, i) => ({ ...f, cor: cores[i % cores.length] }));
  });
  protected readonly modeloPizza = computed(() => this.quadro().modelo as TipoGraficoFatias);

  /** Geometria do gráfico de 6 meses: só escala de desenho sobre os números da API. */
  protected readonly seisMeses = computed(() => {
    const linhas = this.painel().seis_meses;
    const soSobra = this.quadro().modelo === 'so_sobra';
    const valores = linhas.flatMap((l) =>
      soSobra ? [Math.abs(Number(l.sobra))] : [Number(l.rendas), Number(l.despesas)],
    );
    const maximo = Math.max(...valores, 1);
    const passo = LARGURA / linhas.length;
    const altura = soSobra ? BASE / 2 - 4 : BASE - 8;
    const escala = (valor: number) => (Math.abs(valor) / maximo) * altura;
    const meio = BASE / 2;
    const colunas = linhas.map((l, i) => {
      const x = i * passo;
      const rendas = escala(Number(l.rendas));
      const despesas = escala(Number(l.despesas));
      const sobra = Number(l.sobra);
      const alturaSobra = escala(sobra);
      return {
        ...l,
        rotulo: mesAbreviado(l.mes),
        centro: x + passo / 2,
        largura: passo * 0.3,
        xRendas: x + passo * 0.18,
        xDespesas: x + passo * 0.52,
        yRendas: BASE - rendas,
        yDespesas: BASE - despesas,
        hRendas: rendas,
        hDespesas: despesas,
        ySobra: sobra >= 0 ? meio - alturaSobra : meio,
        hSobra: alturaSobra,
        positiva: sobra >= 0,
      };
    });
    const pontos = (campo: 'yRendas' | 'yDespesas') =>
      colunas.map((c) => `${c.centro.toFixed(1)},${c[campo].toFixed(1)}`).join(' ');
    const area = (campo: 'yRendas' | 'yDespesas') =>
      colunas.length === 0
        ? ''
        : `${colunas[0].centro.toFixed(1)},${BASE} ${pontos(campo)} ${colunas[colunas.length - 1].centro.toFixed(1)},${BASE}`;
    return {
      colunas,
      meio,
      linhaRendas: pontos('yRendas'),
      linhaDespesas: pontos('yDespesas'),
      areaRendas: area('yRendas'),
      areaDespesas: area('yDespesas'),
    };
  });

  /** Anel de progresso: comprimento do traço a partir do percentual da API. */
  protected anel(progresso: string): string {
    const circunferencia = 2 * Math.PI * 15;
    const cheio = (Math.min(Number(progresso), 100) / 100) * circunferencia;
    return `${cheio.toFixed(2)} ${circunferencia.toFixed(2)}`;
  }

  /** Cor pelo sinal do texto da API (sem conta). */
  protected tom(id: string, valor: string | null): string {
    if (valor === null) {
      return '';
    }
    if (valor.trim().startsWith('-')) {
      return 'apprumo-perda';
    }
    return id === 'rendas' ? 'apprumo-ganho' : '';
  }

  protected classeResultado(valor: string): string {
    const numero = Number(valor);
    return numero > 0 ? 'apprumo-ganho' : numero < 0 ? 'apprumo-perda' : '';
  }
}
