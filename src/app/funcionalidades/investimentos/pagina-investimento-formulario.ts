import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, pattern, required } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { hojeIso } from '../../compartilhado/mes';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { PADRAO_VALOR, valorParaApi, valorParaCampo } from '../financeiro/rotulos';
import { PedidoAtivo, ServicoInvestimento, TipoAtivo } from './investimentos.service';
import { TIPOS_ATIVO } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

const QUANTIDADE = /^(\d+([.,]\d{1,8})?)?$/;

/** J18 — Novo ativo e edição. Na edição, a posição muda só por aporte, resgate ou atualização. */
@Component({
  selector: 'app-pagina-investimento-formulario',
  imports: [AlertaErro, FormRoot, FormField, HlmButtonImports, HlmFieldImports, HlmInputImports, IndicadorCarregamento],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-investimento-formulario.html',
})
export class PaginaInvestimentoFormulario {
  private readonly api = inject(ServicoInvestimento);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id');
  protected readonly tipos = TIPOS_ATIVO;
  protected readonly hoje = hojeIso();
  protected readonly carregando = signal(this.id !== null);
  protected readonly erroEnvio = signal<string | null>(null);

  readonly modelo = signal({
    nome: '',
    tipo: '' as TipoAtivo | '',
    instituicao: '',
    valor_aplicado: '',
    valor_atual: '',
    quantidade: '',
    data_aplicacao_inicial: '',
    observacao: '',
    tira_do_saldo: true,
  });

  readonly form = form(
    this.modelo,
    (caminho) => {
      required(caminho.nome, { message: 'Informe o nome do ativo.' });
      maxLength(caminho.nome, 80, { message: 'Use até 80 caracteres.' });
      required(caminho.tipo, { message: 'Escolha o tipo.' });
      required(caminho.instituicao, { message: 'Informe a corretora ou o banco.' });
      maxLength(caminho.instituicao, 80, { message: 'Use até 80 caracteres.' });
      pattern(caminho.valor_aplicado, PADRAO_VALOR, { message: 'Use só números, ex.: 1000,00.' });
      pattern(caminho.valor_atual, PADRAO_VALOR, { message: 'Use só números, ex.: 1050,00.' });
      pattern(caminho.quantidade, QUANTIDADE, { message: 'Use só números, ex.: 10 ou 0,5.' });
      maxLength(caminho.observacao, 500, { message: 'Use até 500 caracteres.' });
    },
    {
      submission: {
        action: async () => {
          this.erroEnvio.set(null);
          const dados = this.modelo();
          if (!this.id && (!dados.valor_aplicado.trim() || !dados.valor_atual.trim())) {
            this.erroEnvio.set('Informe o valor aplicado e o valor atual.');
            return;
          }
          if (this.form().invalid()) {
            return;
          }
          const pedido: PedidoAtivo = {
            nome: dados.nome.trim(),
            tipo: dados.tipo as TipoAtivo,
            instituicao: dados.instituicao.trim(),
            quantidade: dados.quantidade.trim() ? dados.quantidade.trim().replace(',', '.') : null,
            data_aplicacao_inicial: dados.data_aplicacao_inicial || null,
            observacao: dados.observacao.trim(),
          };
          if (!this.id) {
            pedido.valor_aplicado = valorParaApi(dados.valor_aplicado);
            pedido.valor_atual = valorParaApi(dados.valor_atual);
            pedido.tira_do_saldo = dados.tira_do_saldo;
          }
          try {
            const salvo = await firstValueFrom(
              this.id ? this.api.editar(this.id, pedido) : this.api.criar(pedido),
            );
            await this.router.navigate(['/investimentos', salvo.id]);
          } catch (erro) {
            this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível salvar o ativo.'));
          }
        },
      },
    },
  );

  constructor() {
    if (this.id) {
      this.api.obter(this.id).subscribe({
        next: (ativo) => {
          this.modelo.set({
            nome: ativo.nome,
            tipo: ativo.tipo,
            instituicao: ativo.instituicao,
            valor_aplicado: valorParaCampo(ativo.valor_aplicado),
            valor_atual: valorParaCampo(ativo.valor_atual),
            quantidade: ativo.quantidade ?? '',
            data_aplicacao_inicial: ativo.data_aplicacao_inicial ?? '',
            observacao: ativo.observacao,
            tira_do_saldo: false,
          });
          this.carregando.set(false);
        },
        error: (erro) => {
          this.carregando.set(false);
          this.erroEnvio.set(mensagemDaApi(erro, 'Ativo não encontrado.'));
        },
      });
    }
  }

  /** O valor atual começa igual ao aplicado; o usuário muda se já valorizou. */
  protected copiarAplicado(): void {
    const dados = this.modelo();
    if (!dados.valor_atual.trim()) {
      this.modelo.update((m) => ({ ...m, valor_atual: m.valor_aplicado }));
    }
  }

  protected voltar() {
    return this.router.navigate(this.id ? ['/investimentos', this.id] : ['/investimentos']);
  }
}
