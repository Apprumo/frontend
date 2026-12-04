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
import { ActivatedRoute, Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { hojeIso, mesAtual, mesCurto, mesValido } from '../../compartilhado/mes';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Categoria, ServicoCategoria } from './categorias.service';
import { Despesa, FormaPagamento, PedidoDespesa, Repeticao, ServicoDespesa } from './despesas.service';
import { PADRAO_VALOR, valorParaApi, valorParaCampo } from './rotulos';

const OPCAO_NOVA_CATEGORIA = '__nova__';

/** J7 — Nova despesa e edição. À vista nasce paga; conta a pagar começa a pagar. */
@Component({
  selector: 'app-pagina-despesa-formulario',
  imports: [
    FormRoot,
    FormField,
    HlmButtonImports,
    HlmFieldImports,
    HlmInputImports,
    CaixaDialogo,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-despesa-formulario.html',
})
export class PaginaDespesaFormulario {
  private readonly despesas = inject(ServicoDespesa);
  private readonly categoriasApi = inject(ServicoCategoria);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id');
  protected readonly opcaoNova = OPCAO_NOVA_CATEGORIA;
  protected readonly mesCurto = mesCurto;
  protected readonly formas: { id: FormaPagamento | 'cartao' | 'parcelado'; rotulo: string; ajuda: string; disponivel: boolean }[] = [
    { id: 'a_vista', rotulo: 'À vista', ajuda: 'Pix, débito ou dinheiro. Já entra paga.', disponivel: true },
    { id: 'conta_a_pagar', rotulo: 'Conta a pagar', ajuda: 'Boleto ou conta com vencimento.', disponivel: true },
    { id: 'cartao', rotulo: 'No cartão', ajuda: 'Em breve, com os cartões.', disponivel: false },
    { id: 'parcelado', rotulo: 'Parcelado', ajuda: 'Em breve, com os cartões.', disponivel: false },
  ];
  protected readonly repeticoes: { id: Repeticao; rotulo: string }[] = [
    { id: 'variavel', rotulo: 'Só desta vez' },
    { id: 'fixa', rotulo: 'Fixa, todo mês' },
  ];

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly original = signal<Despesa | null>(null);
  /** Categorias e, na edição, a despesa: o formulário só aparece com os dois. */
  protected readonly pendentes = signal(this.id !== null ? 2 : 1);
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
  });

  protected readonly rotuloData = computed(() =>
    this.modelo().forma_pagamento === 'a_vista' ? 'Data do pagamento' : 'Vencimento',
  );
  protected readonly explicacao = computed(() => {
    const { forma_pagamento, repeticao } = this.modelo();
    const forma =
      forma_pagamento === 'a_vista'
        ? 'Entra como paga no mês da data do pagamento.'
        : 'Fica a pagar até você marcar como paga. Depois do vencimento, aparece como atrasada.';
    const vez =
      repeticao === 'fixa'
        ? 'Repete todo mês, no mesmo dia, até você encerrar. Cada mês é pago separado.'
        : 'Vale só para o mês da data.';
    return [forma, vez];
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
          const pedido: PedidoDespesa = {
            forma_pagamento: dados.forma_pagamento,
            descricao: dados.descricao.trim(),
            observacao: dados.observacao.trim(),
            valor: valorParaApi(dados.valor),
            categoria: dados.categoria,
            data: dados.data,
            repeticao: dados.repeticao,
          };
          try {
            const salva = await firstValueFrom(
              this.id ? this.despesas.editar(this.id, pedido) : this.despesas.criar(pedido),
            );
            await this.voltar(salva.data.slice(0, 7));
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
          });
          this.categoriaAnterior = despesa.categoria;
          this.pendentes.update((n) => n - 1);
        },
        error: (erro) => {
          this.pendentes.update((n) => n - 1);
          this.erroEnvio.set(mensagemDaApi(erro, 'Despesa não encontrada.'));
        },
      });
    }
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
