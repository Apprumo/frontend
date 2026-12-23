import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, pattern, required } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { mesAtual, mesCurto, mesValido } from '../../compartilhado/mes';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { PedidoRenda, Renda, ServicoRenda, TipoRenda } from './rendas.service';
import { PADRAO_VALOR, valorParaApi, valorParaCampo } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

/** J9 — Nova renda e edição. Mês de referência é mês e ano, sem dia. */
@Component({
  selector: 'app-pagina-renda-formulario',
  imports: [AlertaErro, FormRoot, FormField, HlmButtonImports, HlmFieldImports, HlmInputImports, CaixaDialogo, IndicadorCarregamento],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-renda-formulario.html',
})
export class PaginaRendaFormulario {
  private readonly rendas = inject(ServicoRenda);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id');
  protected readonly mesCurto = mesCurto;
  protected readonly tipos: { id: TipoRenda; rotulo: string; ajuda: string }[] = [
    { id: 'fixa', rotulo: 'Fixa', ajuda: 'Salário, pensão, aposentadoria. Vale todo mês a partir do escolhido.' },
    { id: 'extra', rotulo: 'Extra', ajuda: 'Freelance, bônus, comissão. Vale só no mês escolhido.' },
  ];

  protected readonly carregando = signal(this.id !== null);
  protected readonly original = signal<Renda | null>(null);
  protected readonly erroEnvio = signal<string | null>(null);
  protected readonly confirmarExclusao = signal(false);
  protected readonly mesEncerrar = signal(mesAtual());

  readonly modelo = signal({
    descricao: '',
    valor: '',
    tipo: 'fixa' as TipoRenda,
    no_vale: false,
    mes_referencia: this.mesDaRota(),
  });

  readonly form = form(
    this.modelo,
    (caminho) => {
      required(caminho.descricao, { message: 'Informe a descrição.' });
      maxLength(caminho.descricao, 120, { message: 'Use até 120 caracteres.' });
      required(caminho.valor, { message: 'Informe o valor.' });
      pattern(caminho.valor, PADRAO_VALOR, { message: 'Use só números, ex.: 3500,00.' });
      required(caminho.mes_referencia, { message: 'Escolha o mês.' });
    },
    {
      submission: {
        action: async () => {
          this.erroEnvio.set(null);
          if (this.form().invalid()) {
            return;
          }
          const dados = this.modelo();
          const pedido: PedidoRenda = {
            descricao: dados.descricao.trim(),
            valor: valorParaApi(dados.valor),
            tipo: dados.tipo,
            no_vale: dados.no_vale,
            mes_referencia: dados.mes_referencia,
          };
          try {
            const salva = await firstValueFrom(
              this.id ? this.rendas.editar(this.id, pedido) : this.rendas.criar(pedido),
            );
            await this.voltar(salva.mes_referencia);
          } catch (erro) {
            this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível salvar a renda.'));
          }
        },
      },
    },
  );

  constructor() {
    if (this.id) {
      this.rendas.obter(this.id).subscribe({
        next: (renda) => {
          this.original.set(renda);
          this.modelo.set({
            descricao: renda.descricao,
            valor: valorParaCampo(renda.valor),
            tipo: renda.tipo,
            no_vale: renda.no_vale,
            mes_referencia: renda.mes_referencia,
          });
          this.carregando.set(false);
        },
        error: (erro) => {
          this.carregando.set(false);
          this.erroEnvio.set(mensagemDaApi(erro, 'Renda não encontrada.'));
        },
      });
    }
  }

  private mesDaRota(): string {
    const mes = this.rota.snapshot.queryParamMap.get('mes');
    return mesValido(mes) ? mes : mesAtual();
  }

  protected escolherTipo(tipo: TipoRenda): void {
    this.modelo.update((m) => ({ ...m, tipo }));
  }

  protected async excluir(): Promise<void> {
    if (!this.id) {
      return;
    }
    try {
      await firstValueFrom(this.rendas.excluir(this.id));
      this.confirmarExclusao.set(false);
      await this.voltar();
    } catch (erro) {
      this.confirmarExclusao.set(false);
      this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível excluir a renda.'));
    }
  }

  protected async encerrar(): Promise<void> {
    const mes = this.mesEncerrar();
    if (!this.id || !mesValido(mes)) {
      return;
    }
    try {
      this.original.set(await firstValueFrom(this.rendas.encerrar(this.id, mes)));
    } catch (erro) {
      this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível encerrar a renda fixa.'));
    }
  }

  protected voltar(mes?: string) {
    const daRota = this.rota.snapshot.queryParamMap.get('mes');
    const destino = mesValido(mes) ? mes : mesValido(daRota) ? daRota : undefined;
    return this.router.navigate(['/rendas'], { queryParams: destino ? { mes: destino } : {} });
  }
}
