import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { diaEMes } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { PedidoCompartilhamento } from '../amigos/amigos.service';
import { DivisaoCompartilhada } from '../amigos/divisao-compartilhada';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Cartao, ServicoCartao } from '../cartoes/cartoes.service';
import { Categoria, ServicoCategoria } from '../financeiro/categorias.service';
import { PADRAO_VALOR, valorParaApi, valorParaCampo } from '../financeiro/rotulos';
import { Ativo, ServicoInvestimento } from '../investimentos/investimentos.service';
import { Objetivo, ServicoObjetivo } from '../objetivos/objetivos.service';
import {
  Importacao,
  LinhaImportada,
  OPCOES_VIRA,
  ROTULO_SITUACAO_LINHA,
  ROTULO_VIRA,
  ServicoImportacoes,
  Vira,
} from './importacoes.service';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

type Edicao = {
  indice: number;
  data: string;
  descricao: string;
  valor: string;
  vira: Vira;
  categoria: string;
  /** Categoria nova vinda da planilha (criada ao confirmar). */
  categoria_nome: string;
  investimento: string;
  /** Caixinha (objetivo) de um aporte/resgate de RDB. */
  objetivo: string;
  /** Cartão da compra, só na planilha (fatura já tem o cartão da importação). */
  cartao: string;
  /** Quantidade de parcelas de uma compra no cartão. */
  numeroParcelas: string;
};

const NOVA = '__nova__';

/** J29, etapas 2 e 3 — Revisar, corrigir e confirmar. Totais vêm da API. */
@Component({
  selector: 'app-pagina-revisar',
  imports: [AlertaErro, NgIcon, HlmButtonImports, HlmInputImports, PipeDinheiro, CaixaDialogo, DivisaoCompartilhada, IndicadorCarregamento],
  providers: [provideIcons({ lucideCircleCheck })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-revisar.html',
})
export class PaginaRevisar {
  private readonly api = inject(ServicoImportacoes);
  private readonly categoriasApi = inject(ServicoCategoria);
  private readonly investimentosApi = inject(ServicoInvestimento);
  private readonly objetivosApi = inject(ServicoObjetivo);
  private readonly cartoesApi = inject(ServicoCartao);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id') ?? '';
  protected readonly diaEMes = diaEMes;
  protected readonly rotuloVira = ROTULO_VIRA;
  protected readonly rotuloSituacao = ROTULO_SITUACAO_LINHA;

  protected readonly importacao = signal<Importacao | null>(null);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly ativos = signal<Ativo[]>([]);
  protected readonly objetivos = signal<Objetivo[]>([]);
  protected readonly cartoes = signal<Cartao[]>([]);
  protected readonly erro = signal<string | null>(null);
  protected readonly errosLinhas = signal<Record<string, string>>({});
  protected readonly resultado = signal<string | null>(null);
  protected readonly confirmando = signal(false);

  protected readonly edicao = signal<Edicao | null>(null);
  protected readonly divisao = signal<PedidoCompartilhamento | null>(null);
  protected readonly erroEdicao = signal<string | null>(null);

  protected readonly nomeCategoria = computed(
    () => new Map(this.categorias().map((c) => [c.id, c.nome])),
  );
  protected readonly opcoesVira = computed(() => {
    const i = this.importacao();
    const e = this.edicao();
    if (!i) {
      return [];
    }
    const base = OPCOES_VIRA[i.tipo];
    const atual = e ? i.linhas?.[e.indice]?.vira : undefined;
    return atual && !base.includes(atual) ? [atual, ...base] : base;
  });
  protected readonly nova = NOVA;
  /** Dividir com amigos: só despesa à vista e compra no cartão. */
  protected readonly ehDespesa = computed(() => {
    const vira = this.edicao()?.vira;
    return vira === 'despesa' || vira === 'compra';
  });
  protected readonly precisaCategoria = computed(
    () => this.ehDespesa() || this.edicao()?.vira === 'despesa_vale',
  );
  /** RDB identificado no extrato: pede qual caixinha recebe o aporte/resgate. */
  protected readonly ehObjetivo = computed(() => {
    const vira = this.edicao()?.vira;
    return vira === 'aporte_objetivo' || vira === 'resgate_objetivo';
  });
  /** Compra no cartão: pede quantas parcelas e, na planilha, qual cartão. */
  protected readonly ehCompra = computed(() => this.edicao()?.vira === 'compra');
  protected readonly ehCompraDaPlanilha = computed(
    () => this.ehCompra() && this.importacao()?.tipo === 'planilha',
  );

  constructor() {
    this.api.obter(this.id).subscribe({
      next: (i) => this.importacao.set(i),
      error: (erro) => this.erro.set(mensagemDaApi(erro, 'Importação não encontrada.')),
    });
    this.categoriasApi.listar().subscribe({ next: (l) => this.categorias.set(l), error: () => undefined });
    this.investimentosApi.listar().subscribe({
      next: (r) => this.ativos.set(r.investimentos),
      error: () => undefined,
    });
    this.objetivosApi.listar().subscribe({
      next: (r) => this.objetivos.set(r.objetivos),
      error: () => undefined,
    });
    this.cartoesApi.listar().subscribe({ next: (l) => this.cartoes.set(l), error: () => undefined });
  }

  private async atualizar(pedido: Promise<Importacao>): Promise<boolean> {
    this.erro.set(null);
    try {
      this.importacao.set(await pedido);
      return true;
    } catch (erro) {
      this.erro.set(mensagemDaApi(erro, 'Não foi possível atualizar.'));
      return false;
    }
  }

  protected alternarLinha(linha: LinhaImportada): void {
    void this.atualizar(
      firstValueFrom(this.api.corrigir(this.id, linha.indice, { selecionada: !linha.selecionada })),
    );
  }

  protected marcarTodas(selecionada: boolean): void {
    void this.atualizar(firstValueFrom(this.api.marcarTodas(this.id, selecionada)));
  }

  /** Trocar a categoria direto na linha da tabela, sem abrir "Corrigir". */
  protected mudarCategoriaLinha(linha: LinhaImportada, categoriaId: string): void {
    void this.atualizar(
      firstValueFrom(
        this.api.corrigir(this.id, linha.indice, {
          categoria: categoriaId || null,
          categoria_nome: categoriaId ? null : linha.categoria_nome,
        }),
      ),
    );
  }

  /** Se a linha precisa de categoria (despesa/compra/estorno/vale) para ser importada. */
  protected precisaCategoriaLinha(linha: LinhaImportada): boolean {
    return (
      linha.vira === 'despesa' ||
      linha.vira === 'compra' ||
      linha.vira === 'estorno' ||
      linha.vira === 'despesa_vale'
    );
  }

  protected abrirCorrecao(linha: LinhaImportada): void {
    this.erroEdicao.set(null);
    this.edicao.set({
      indice: linha.indice,
      data: linha.data,
      descricao: linha.descricao,
      valor: valorParaCampo(linha.valor),
      vira: linha.vira,
      categoria: linha.categoria ?? '',
      categoria_nome: linha.categoria_nome ?? '',
      investimento: linha.investimento ?? '',
      objetivo: linha.objetivo ?? '',
      cartao: linha.cartao ?? '',
      numeroParcelas: linha.numero_parcelas ? String(linha.numero_parcelas) : (linha.parcela?.total ? String(linha.parcela.total) : ''),
    });
    this.divisao.set(linha.compartilhamento);
  }

  protected escolherCategoria(valor: string): void {
    // "Nova: X" mantém a categoria da planilha; escolher uma existente a substitui ao salvar.
    this.mudar('categoria', valor === NOVA ? '' : valor);
  }

  protected mudar<K extends keyof Edicao>(campo: K, valor: Edicao[K]): void {
    this.edicao.update((e) => (e ? { ...e, [campo]: valor } : e));
  }

  async salvarCorrecao(): Promise<void> {
    const e = this.edicao();
    if (!e) {
      return;
    }
    if (!PADRAO_VALOR.test(e.valor.trim())) {
      this.erroEdicao.set('Informe o valor, ex.: 49,90.');
      return;
    }
    const parcelas = e.numeroParcelas ? Number(e.numeroParcelas) : null;
    if (parcelas !== null && (parcelas < 2 || parcelas > 48)) {
      this.erroEdicao.set('O número de parcelas vai de 2 a 48 (1 parcela é "No cartão", sem parcelar).');
      return;
    }
    const divisao = this.divisao();
    if (divisao && divisao.amigos.length === 0) {
      this.erroEdicao.set('Escolha com quem dividir.');
      return;
    }
    try {
      const atualizada = await firstValueFrom(
        this.api.corrigir(this.id, e.indice, {
          data: e.data,
          descricao: e.descricao.trim(),
          valor: valorParaApi(e.valor),
          vira: e.vira,
          categoria: e.categoria || null,
          categoria_nome: e.categoria ? null : e.categoria_nome || null,
          investimento: e.investimento || null,
          objetivo: e.objetivo || null,
          cartao: e.cartao || null,
          numero_parcelas: e.numeroParcelas ? Number(e.numeroParcelas) : null,
          compartilhamento: this.ehDespesa() ? divisao : null,
          selecionada: true,
        }),
      );
      this.importacao.set(atualizada);
      this.edicao.set(null);
    } catch (erro) {
      this.erroEdicao.set(mensagemDaApi(erro, 'Não foi possível corrigir a linha.'));
    }
  }

  async confirmar(): Promise<void> {
    this.erro.set(null);
    this.errosLinhas.set({});
    this.confirmando.set(true);
    try {
      const r = await firstValueFrom(this.api.confirmar(this.id));
      this.resultado.set(r.mensagem);
    } catch (erro) {
      const linhas = (erro as { error?: { erros?: { linhas?: Record<string, string> } } }).error?.erros
        ?.linhas;
      this.errosLinhas.set(linhas ?? {});
      this.erro.set(mensagemDaApi(erro, 'Não foi possível confirmar.'));
    } finally {
      this.confirmando.set(false);
    }
  }

  async descartar(): Promise<void> {
    try {
      await firstValueFrom(this.api.descartar(this.id));
      await this.router.navigate(['/importar']);
    } catch (erro) {
      this.erro.set(mensagemDaApi(erro, 'Não foi possível descartar.'));
    }
  }

  protected irPara(rota: string): void {
    void this.router.navigate([rota]);
  }
}
