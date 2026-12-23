import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePencil } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { diaEMes, mesValido } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { SeletorMes } from '../../compartilhado/seletor-mes';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Cartao, Fatura, LancamentoFatura, ServicoCartao } from './cartoes.service';
import { CLASSE_SITUACAO_FATURA, ROTULO_SITUACAO_FATURA, SELO_SITUACAO_FATURA } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

/** J25 — Cartão e fatura do mês. Totais e situação vêm da API. */
@Component({
  selector: 'app-pagina-cartao',
  imports: [AlertaErro, RouterLink, NgIcon, HlmButtonImports, PipeDinheiro, SeletorMes, IndicadorCarregamento],
  providers: [provideIcons({ lucidePencil })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-cartao.html',
})
export class PaginaCartao {
  private readonly api = inject(ServicoCartao);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id') ?? '';
  protected readonly diaEMes = diaEMes;
  protected readonly rotuloSituacao = ROTULO_SITUACAO_FATURA;
  protected readonly classeSituacao = CLASSE_SITUACAO_FATURA;
  protected readonly selosituacaofatura = SELO_SITUACAO_FATURA;

  protected readonly cartao = signal<Cartao | null>(null);
  protected readonly fatura = signal<Fatura | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly ocupado = signal(false);
  /** Vazio até o cartão chegar: aí abre na fatura atual (ou no `?mes=` da rota). */
  protected readonly mes = signal('');

  constructor() {
    this.carregarCartao(true);
    effect(() => {
      const mes = this.mes();
      if (mes) {
        untracked(() => this.carregarFatura(mes));
      }
    });
  }

  private carregarCartao(escolherMes: boolean): void {
    this.api.obter(this.id).subscribe({
      next: (cartao) => {
        this.cartao.set(cartao);
        if (escolherMes) {
          const daRota = this.rota.snapshot.queryParamMap.get('mes');
          this.mes.set(mesValido(daRota) ? daRota : cartao.fatura_atual.mes);
        }
      },
      error: (erro) => this.erro.set(mensagemDaApi(erro, 'Cartão não encontrado.')),
    });
  }

  private carregarFatura(mes: string): void {
    this.fatura.set(null);
    this.api.fatura(this.id, mes).subscribe({
      next: (fatura) => this.fatura.set(fatura),
      error: (erro) => this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar a fatura.')),
    });
  }

  protected alternarPaga(): void {
    const fatura = this.fatura();
    if (!fatura) {
      return;
    }
    const pedido =
      fatura.situacao === 'paga'
        ? this.api.desfazerPagamentoFatura(this.id, fatura.mes)
        : this.api.pagarFatura(this.id, fatura.mes);
    this.ocupado.set(true);
    pedido.subscribe({
      next: (atualizada) => {
        this.fatura.set(atualizada);
        this.ocupado.set(false);
        this.carregarCartao(false);
      },
      error: (erro) => {
        this.ocupado.set(false);
        this.erro.set(mensagemDaApi(erro, 'Não foi possível atualizar a fatura.'));
      },
    });
  }

  protected abrir(lancamento: LancamentoFatura): void {
    const destino =
      lancamento.tipo === 'parcela'
        ? ['/despesas', lancamento.id, 'parcelas']
        : ['/despesas', lancamento.id];
    void this.router.navigate(destino);
  }
}
