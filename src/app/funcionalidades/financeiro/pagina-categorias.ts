import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { form, FormField, FormRoot, maxLength, required } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucidePencil, lucideTags, lucideTrash2, lucideX } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom, map } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Categoria, ServicoCategoria } from './categorias.service';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

/** J6 — Categorias do usuário. Toda despesa precisa de uma. */
@Component({
  selector: 'app-pagina-categorias',
  imports: [AlertaErro,
    FormRoot,
    FormField,
    NgIcon,
    HlmButtonImports,
    HlmFieldImports,
    HlmInputImports,
    CaixaDialogo,
    IndicadorCarregamento,
  ],
  providers: [provideIcons({ lucidePencil, lucideTrash2, lucideCheck, lucideX, lucideTags })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-categorias.html',
})
export class PaginaCategorias {
  private readonly api = inject(ServicoCategoria);
  private readonly rota = inject(ActivatedRoute);
  private readonly campoNome = viewChild<ElementRef<HTMLInputElement>>('campoNome');

  protected readonly categorias = signal<Categoria[] | null>(null);
  protected readonly erroLista = signal<string | null>(null);
  protected readonly erroEnvio = signal<string | null>(null);
  protected readonly editando = signal<string | null>(null);
  protected readonly paraExcluir = signal<Categoria | null>(null);
  protected readonly erroExclusao = signal<string | null>(null);
  protected readonly focarNova = toSignal(
    this.rota.queryParamMap.pipe(map((parametros) => parametros.get('nova') === '1')),
    { initialValue: false },
  );

  readonly modelo = signal({ nome: '' });
  readonly form = form(
    this.modelo,
    (caminho) => {
      required(caminho.nome, { message: 'Informe o nome da categoria.' });
      maxLength(caminho.nome, 80, { message: 'Use até 80 caracteres.' });
    },
    {
      submission: {
        action: async () => {
          this.erroEnvio.set(null);
          if (this.form().invalid()) {
            return;
          }
          try {
            const criada = await firstValueFrom(this.api.criar(this.modelo().nome));
            this.categorias.update((lista) =>
              [...(lista ?? []), criada].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
            );
            this.modelo.set({ nome: '' });
          } catch (erro) {
            this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível criar a categoria.'));
          }
        },
      },
    },
  );

  readonly modeloRenomear = signal({ nome: '' });
  readonly formRenomear = form(
    this.modeloRenomear,
    (caminho) => {
      required(caminho.nome, { message: 'Informe o nome.' });
      maxLength(caminho.nome, 80, { message: 'Use até 80 caracteres.' });
    },
    {
      submission: {
        action: async () => {
          const id = this.editando();
          if (!id || this.formRenomear().invalid()) {
            return;
          }
          try {
            const renomeada = await firstValueFrom(this.api.renomear(id, this.modeloRenomear().nome));
            this.categorias.update((lista) =>
              (lista ?? []).map((c) => (c.id === id ? { ...c, nome: renomeada.nome } : c)),
            );
            this.editando.set(null);
          } catch (erro) {
            this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível renomear.'));
          }
        },
      },
    },
  );

  constructor() {
    this.carregar();
  }

  protected carregar(): void {
    this.erroLista.set(null);
    this.api.listar().subscribe({
      next: (lista) => {
        this.categorias.set(lista);
        if (this.focarNova()) {
          queueMicrotask(() => this.campoNome()?.nativeElement.focus());
        }
      },
      error: (erro) => {
        this.categorias.set([]);
        this.erroLista.set(mensagemDaApi(erro, 'Não foi possível carregar as categorias.'));
      },
    });
  }

  protected comecarRenomear(categoria: Categoria): void {
    this.erroEnvio.set(null);
    this.modeloRenomear.set({ nome: categoria.nome });
    this.editando.set(categoria.id);
  }

  protected pedirExclusao(categoria: Categoria): void {
    this.erroExclusao.set(null);
    this.paraExcluir.set(categoria);
  }

  protected async confirmarExclusao(): Promise<void> {
    const categoria = this.paraExcluir();
    if (!categoria) {
      return;
    }
    try {
      await firstValueFrom(this.api.excluir(categoria.id));
      this.categorias.update((lista) => (lista ?? []).filter((c) => c.id !== categoria.id));
      this.paraExcluir.set(null);
    } catch (erro) {
      this.erroExclusao.set(mensagemDaApi(erro, 'Não foi possível excluir.'));
    }
  }
}
