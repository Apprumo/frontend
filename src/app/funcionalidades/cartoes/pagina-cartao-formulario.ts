import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, pattern, required } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { PADRAO_VALOR, valorParaApi, valorParaCampo } from '../financeiro/rotulos';
import { PedidoCartao, ServicoCartao } from './cartoes.service';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

const DIA = /^([1-9]|[12]\d|3[01])$/;

/** J11 — Novo cartão e edição. Só o final do número; nunca o número completo. */
@Component({
  selector: 'app-pagina-cartao-formulario',
  imports: [AlertaErro, FormRoot, FormField, HlmButtonImports, HlmFieldImports, HlmInputImports, CaixaDialogo, IndicadorCarregamento],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-cartao-formulario.html',
})
export class PaginaCartaoFormulario {
  private readonly api = inject(ServicoCartao);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id');
  protected readonly carregando = signal(this.id !== null);
  protected readonly erroEnvio = signal<string | null>(null);
  protected readonly confirmarExclusao = signal(false);

  readonly modelo = signal({
    nome: '',
    final: '',
    limite: '',
    dia_fechamento: '',
    dia_vencimento: '',
  });

  readonly form = form(
    this.modelo,
    (caminho) => {
      required(caminho.nome, { message: 'Informe o nome do cartão.' });
      maxLength(caminho.nome, 80, { message: 'Use até 80 caracteres.' });
      pattern(caminho.final, /^(\d{4})?$/, { message: 'Só os 4 últimos dígitos.' });
      required(caminho.limite, { message: 'Informe o limite.' });
      pattern(caminho.limite, PADRAO_VALOR, { message: 'Use só números, ex.: 5000,00.' });
      required(caminho.dia_fechamento, { message: 'Informe o dia de fechamento.' });
      pattern(caminho.dia_fechamento, DIA, { message: 'Use um dia de 1 a 31.' });
      required(caminho.dia_vencimento, { message: 'Informe o dia de vencimento.' });
      pattern(caminho.dia_vencimento, DIA, { message: 'Use um dia de 1 a 31.' });
    },
    {
      submission: {
        action: async () => {
          this.erroEnvio.set(null);
          if (this.form().invalid()) {
            return;
          }
          const dados = this.modelo();
          const pedido: PedidoCartao = {
            nome: dados.nome.trim(),
            final: dados.final.trim() || null,
            limite: valorParaApi(dados.limite),
            dia_fechamento: Number(dados.dia_fechamento),
            dia_vencimento: Number(dados.dia_vencimento),
          };
          try {
            const salvo = await firstValueFrom(
              this.id ? this.api.editar(this.id, pedido) : this.api.criar(pedido),
            );
            await this.router.navigate(['/cartoes', salvo.id]);
          } catch (erro) {
            this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível salvar o cartão.'));
          }
        },
      },
    },
  );

  constructor() {
    if (this.id) {
      this.api.obter(this.id).subscribe({
        next: (cartao) => {
          this.modelo.set({
            nome: cartao.nome,
            final: cartao.final ?? '',
            limite: valorParaCampo(cartao.limite),
            dia_fechamento: String(cartao.dia_fechamento),
            dia_vencimento: String(cartao.dia_vencimento),
          });
          this.carregando.set(false);
        },
        error: (erro) => {
          this.carregando.set(false);
          this.erroEnvio.set(mensagemDaApi(erro, 'Cartão não encontrado.'));
        },
      });
    }
  }

  protected voltar() {
    return this.router.navigate(this.id ? ['/cartoes', this.id] : ['/cartoes']);
  }

  protected async excluir(): Promise<void> {
    if (!this.id) {
      return;
    }
    try {
      await firstValueFrom(this.api.excluir(this.id));
      this.confirmarExclusao.set(false);
      await this.router.navigate(['/cartoes']);
    } catch (erro) {
      this.confirmarExclusao.set(false);
      this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível excluir o cartão.'));
    }
  }
}
