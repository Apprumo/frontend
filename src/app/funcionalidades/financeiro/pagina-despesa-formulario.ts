import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  maxLength,
  pattern,
  required,
} from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { hojeIso, mesAtual, mesCurto, mesValido } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { PedidoCompartilhamento } from '../amigos/amigos.service';
import { DivisaoCompartilhada } from '../amigos/divisao-compartilhada';
import { ROTULO_DIVISAO, ROTULO_PARTICIPACAO } from '../amigos/rotulos';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Cartao, ServicoCartao } from '../cartoes/cartoes.service';
import { Categoria, ServicoCategoria } from './categorias.service';
import { Despesa, FormaPagamento, PedidoDespesa, Repeticao, ServicoDespesa } from './despesas.service';
import { ServicoParcelamento, SimulacaoParcelas } from './parcelas.service';
import { FORMAS_NO_CARTAO, PADRAO_VALOR, valorParaApi, valorParaCampo } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

const OPCAO_NOVA_CATEGORIA = '__nova__';

/** J7 — Nova despesa e edição. À vista nasce paga; conta a pagar começa a pagar. */
@Component({
  selector: 'app-pagina-despesa-formulario',
  imports: [AlertaErro,
    FormRoot,
    FormField,
    RouterLink,
    PipeDinheiro,
    HlmButtonImports,
    HlmFieldImports,
    HlmInputImports,
    CaixaDialogo,
    DivisaoCompartilhada,
    IndicadorCarregamento,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-despesa-formulario.html',
})
export class PaginaDespesaFormulario {
  private readonly despesas = inject(ServicoDespesa);
  private readonly categoriasApi = inject(ServicoCategoria);
  private readonly cartoesApi = inject(ServicoCartao);
  private readonly parcelamento = inject(ServicoParcelamento);
  private temporizadorSimulacao: ReturnType<typeof setTimeout> | undefined;
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id');
  protected readonly opcaoNova = OPCAO_NOVA_CATEGORIA;
  protected readonly mesCurto = mesCurto;
  protected readonly formas: { id: FormaPagamento; rotulo: string; ajuda: string }[] = [
    { id: 'a_vista', rotulo: 'À vista', ajuda: 'Pix, débito ou dinheiro. Já entra paga.' },
    { id: 'conta_a_pagar', rotulo: 'Conta a pagar', ajuda: 'Boleto ou conta com vencimento.' },
    { id: 'cartao', rotulo: 'No cartão', ajuda: 'Crédito, uma vez. Entra na fatura.' },
    { id: 'parcelado', rotulo: 'Parcelado', ajuda: 'No cartão, de 2 a 48 parcelas.' },
    { id: 'vale', rotulo: 'No vale', ajuda: 'Vale alimentação/refeição. Não sai da conta.' },
  ];
  protected readonly repeticoes: { id: Repeticao; rotulo: string }[] = [
    { id: 'variavel', rotulo: 'Só desta vez' },
    { id: 'fixa', rotulo: 'Fixa, todo mês' },
  ];

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly cartoes = signal<Cartao[]>([]);
  protected readonly original = signal<Despesa | null>(null);
  /** J27 — divisão com amigos; `null` = não compartilhada. */
  protected readonly compartilhamento = signal<PedidoCompartilhamento | null>(null);
  protected readonly rotuloDivisao = ROTULO_DIVISAO;
  protected readonly rotuloParticipacao = ROTULO_PARTICIPACAO;
  /** Categorias, cartões e, na edição, a despesa: o formulário só aparece com tudo. */
  protected readonly pendentes = signal(this.id !== null ? 3 : 2);
  protected readonly simulacao = signal<SimulacaoParcelas | null>(null);
  protected readonly erroEnvio = signal<string | null>(null);
  protected readonly novaCategoriaAberta = signal(false);
  protected readonly erroCategoria = signal<string | null>(null);
  protected readonly confirmarExclusao = signal(false);
  protected readonly mesEncerrar = signal(mesAtual());
  private categoriaAnterior = '';

  readonly modelo = signal({
    forma_pagamento: 'a_vista' as FormaPagamento,
    descricao: '',
    observacao: '',
    valor: '',
    categoria: '',
    data: hojeIso(),
    repeticao: 'variavel' as Repeticao,
    cartao: '',
    numero_parcelas: '',
  });

  protected readonly noCartao = computed(() =>
    FORMAS_NO_CARTAO.includes(this.modelo().forma_pagamento),
  );
  protected readonly parcelado = computed(() => this.modelo().forma_pagamento === 'parcelado');
  protected readonly rotuloData = computed(() => {
    const forma = this.modelo().forma_pagamento;
    if (forma === 'a_vista' || forma === 'vale') {
      return 'Data do pagamento';
    }
    return forma === 'conta_a_pagar' ? 'Vencimento' : 'Data da compra';
  });
  protected readonly explicacao = computed(() => {
    const { forma_pagamento, repeticao } = this.modelo();
    const formas: Record<FormaPagamento, string> = {
      a_vista: 'Entra como paga no mês da data do pagamento.',
      conta_a_pagar:
        'Fica a pagar até você marcar como paga. Depois do vencimento, aparece como atrasada.',
      cartao:
        'Entra na fatura do cartão: compra até o dia do fechamento vai na fatura do mês; depois, na seguinte. É paga junto com a fatura.',
      parcelado:
        'Cada parcela entra na fatura do mês dela, a partir da fatura da compra. As parcelas são pagas uma a uma.',
      vale: 'Entra como paga e sai do saldo do vale, não do saldo da conta. A reserva de emergência conta este gasto se ele for fixo.',
    };
    const vez =
      forma_pagamento === 'parcelado'
        ? null
        : repeticao === 'fixa'
          ? forma_pagamento === 'cartao'
            ? 'Repete em toda fatura até você encerrar (ex.: assinatura).'
            : 'Repete todo mês, no mesmo dia, até você encerrar. Cada mês é pago separado.'
          : 'Vale só para o mês ' + (forma_pagamento === 'cartao' ? 'da fatura.' : 'da data.');
    return vez ? [formas[forma_pagamento], vez] : [formas[forma_pagamento]];
  });

  readonly form = form(
    this.modelo,
    (caminho) => {
      required(caminho.descricao, { message: 'Informe a descrição.' });
      maxLength(caminho.descricao, 120, { message: 'Use até 120 caracteres.' });
      maxLength(caminho.observacao, 500, { message: 'Use até 500 caracteres.' });
      required(caminho.valor, { message: 'Informe o valor.' });
      pattern(caminho.valor, PADRAO_VALOR, { message: 'Use só números, ex.: 49,90.' });
      required(caminho.categoria, { message: 'Escolha uma categoria.' });
      required(caminho.data, { message: 'Informe a data.' });
    },
    {
      submission: {
        action: async () => {
          this.erroEnvio.set(null);
          if (this.form().invalid() || this.modelo().categoria === OPCAO_NOVA_CATEGORIA) {
            return;
          }
          const dados = this.modelo();
          const noCartao = FORMAS_NO_CARTAO.includes(dados.forma_pagamento);
          const parcelado = dados.forma_pagamento === 'parcelado';
          if (noCartao && !dados.cartao) {
            this.erroEnvio.set('Escolha o cartão.');
            return;
          }
          if (parcelado && !this.numeroValido(dados.numero_parcelas)) {
            this.erroEnvio.set('Informe de 2 a 48 parcelas.');
            return;
          }
          const divisao = this.compartilhamento();
          if (divisao && divisao.amigos.length === 0) {
            this.erroEnvio.set('Escolha com quem dividir.');
            return;
          }
          const pedido: PedidoDespesa = {
            forma_pagamento: dados.forma_pagamento,
            descricao: dados.descricao.trim(),
            observacao: dados.observacao.trim(),
            valor: valorParaApi(dados.valor),
            categoria: dados.categoria,
            data: dados.data,
            repeticao: parcelado ? 'variavel' : dados.repeticao,
            cartao: noCartao ? dados.cartao : null,
            numero_parcelas: parcelado ? Number(dados.numero_parcelas) : null,
          };
          if (divisao) {
            pedido.compartilhamento = divisao;
          } else if (this.original()?.compartilhamento) {
            pedido.compartilhamento = null;
          }
          try {
            const salva = await firstValueFrom(
              this.id ? this.despesas.editar(this.id, pedido) : this.despesas.criar(pedido),
            );
            if (salva.forma_pagamento === 'parcelado') {
              await this.router.navigate(['/despesas', salva.id, 'parcelas']);
            } else if (salva.forma_pagamento === 'cartao' && salva.cartao) {
              await this.router.navigate(['/cartoes', salva.cartao]);
            } else {
              await this.voltar(salva.data.slice(0, 7));
            }
          } catch (erro) {
            this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível salvar a despesa.'));
          }
        },
      },
    },
  );

  readonly modeloCategoria = signal({ nome: '' });
  readonly formCategoria = form(
    this.modeloCategoria,
    (caminho) => {
      required(caminho.nome, { message: 'Informe o nome da categoria.' });
      maxLength(caminho.nome, 80, { message: 'Use até 80 caracteres.' });
    },
    {
      submission: {
        action: async () => {
          this.erroCategoria.set(null);
          if (this.formCategoria().invalid()) {
            return;
          }
          try {
            const criada = await firstValueFrom(this.categoriasApi.criar(this.modeloCategoria().nome));
            this.categorias.update((lista) =>
              [...lista, criada].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
            );
            this.modelo.update((m) => ({ ...m, categoria: criada.id }));
            this.novaCategoriaAberta.set(false);
          } catch (erro) {
            this.erroCategoria.set(mensagemDaApi(erro, 'Não foi possível criar a categoria.'));
          }
        },
      },
    },
  );

  constructor() {
    this.categoriasApi.listar().subscribe({
      next: (lista) => {
        this.categorias.set(lista);
        this.pendentes.update((n) => n - 1);
      },
      error: (erro) => {
        this.pendentes.update((n) => n - 1);
        this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível carregar as categorias.'));
      },
    });
    this.cartoesApi.listar().subscribe({
      next: (lista) => {
        this.cartoes.set(lista);
        this.pendentes.update((n) => n - 1);
      },
      error: () => this.pendentes.update((n) => n - 1),
    });
    if (this.id) {
      this.despesas.obter(this.id).subscribe({
        next: (despesa) => {
          this.original.set(despesa);
          this.modelo.set({
            forma_pagamento: despesa.forma_pagamento,
            descricao: despesa.descricao,
            observacao: despesa.observacao,
            valor: valorParaCampo(despesa.valor),
            categoria: despesa.categoria,
            data: despesa.data,
            repeticao: despesa.repeticao,
            cartao: despesa.cartao ?? '',
            numero_parcelas: despesa.numero_parcelas ? String(despesa.numero_parcelas) : '',
          });
          this.categoriaAnterior = despesa.categoria;
          const c = despesa.compartilhamento;
          if (c) {
            this.compartilhamento.set({
              divisao: c.divisao,
              amigos: c.participantes.map((p) => p.amigo.id),
              partes:
                c.divisao === 'valor'
                  ? Object.fromEntries(c.participantes.map((p) => [p.amigo.id, p.valor_parte]))
                  : undefined,
            });
          }
          this.pendentes.update((n) => n - 1);
        },
        error: (erro) => {
          this.pendentes.update((n) => n - 1);
          this.erroEnvio.set(mensagemDaApi(erro, 'Despesa não encontrada.'));
        },
      });
    }
    // Parcelado: os valores das parcelas vêm do backend (`/parcelamentos/simular/`).
    effect(() => {
      const { forma_pagamento, valor, numero_parcelas } = this.modelo();
      untracked(() => this.agendarSimulacao(forma_pagamento, valor, numero_parcelas));
    });
    // "+ Adicionar nova categoria…" é a última opção da lista: abre o modal.
    effect(() => {
      const categoria = this.modelo().categoria;
      untracked(() => {
        if (categoria === OPCAO_NOVA_CATEGORIA) {
          this.modeloCategoria.set({ nome: '' });
          this.erroCategoria.set(null);
          this.novaCategoriaAberta.set(true);
        } else {
          this.categoriaAnterior = categoria;
        }
      });
    });
  }

  private numeroValido(texto: string): boolean {
    const numero = Number(texto);
    return /^\d{1,2}$/.test(texto) && numero >= 2 && numero <= 48;
  }

  private agendarSimulacao(forma: FormaPagamento, valor: string, numero: string): void {
    clearTimeout(this.temporizadorSimulacao);
    if (forma !== 'parcelado' || !PADRAO_VALOR.test(valor.trim()) || !this.numeroValido(numero)) {
      this.simulacao.set(null);
      return;
    }
    this.temporizadorSimulacao = setTimeout(() => {
      this.parcelamento.simular(valorParaApi(valor), Number(numero)).subscribe({
        next: (resultado) => this.simulacao.set(resultado),
        error: () => this.simulacao.set(null),
      });
    }, 300);
  }

  protected escolherForma(forma: FormaPagamento): void {
    this.modelo.update((m) => ({ ...m, forma_pagamento: forma }));
  }

  protected escolherRepeticao(repeticao: Repeticao): void {
    this.modelo.update((m) => ({ ...m, repeticao }));
  }

  protected cancelarNovaCategoria(): void {
    this.novaCategoriaAberta.set(false);
    this.modelo.update((m) => ({ ...m, categoria: this.categoriaAnterior }));
  }

  protected async excluir(): Promise<void> {
    if (!this.id) {
      return;
    }
    try {
      await firstValueFrom(this.despesas.excluir(this.id));
      this.confirmarExclusao.set(false);
      await this.voltar(this.modelo().data.slice(0, 7));
    } catch (erro) {
      this.confirmarExclusao.set(false);
      this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível excluir a despesa.'));
    }
  }

  protected async encerrar(): Promise<void> {
    const mes = this.mesEncerrar();
    if (!this.id || !mesValido(mes)) {
      return;
    }
    try {
      const atualizada = await firstValueFrom(this.despesas.encerrar(this.id, mes));
      this.original.set(atualizada);
    } catch (erro) {
      this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível encerrar a despesa fixa.'));
    }
  }

  protected voltar(mes?: string) {
    const daRota = this.rota.snapshot.queryParamMap.get('mes');
    const destino = mesValido(mes) ? mes : mesValido(daRota) ? daRota : undefined;
    return this.router.navigate(['/despesas'], { queryParams: destino ? { mes: destino } : {} });
  }
}
