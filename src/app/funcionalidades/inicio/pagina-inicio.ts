import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { diaEMes, mesAtual, nomeDoMes } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { SeletorMes } from '../../compartilhado/seletor-mes';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { ResumoMes, ServicoResumoMes } from '../financeiro/resumo-mes.service';
import { CLASSE_SITUACAO, ROTULO_SITUACAO } from '../financeiro/rotulos';

type Quadrinho = { id: string; rotulo: string; valor: string; tom?: 'ganho' | 'perda' };
type Aba = 'categorias' | 'proximas';

/**
 * J10 — Início. Os números vêm prontos de `GET /resumo-mes/`; a tela só mostra.
 * No computador: quadrinhos em grade e os quadros lado a lado. No celular: o saldo previsto
 * em destaque no topo, os outros quadrinhos num carrossel e um quadro por vez, por abas.
 */
@Component({
  selector: 'app-pagina-inicio',
  imports: [RouterLink, HlmButtonImports, PipeDinheiro, SeletorMes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-inicio.html',
})
export class PaginaInicio {
  private readonly api = inject(ServicoResumoMes);

  protected readonly diaEMes = diaEMes;
  protected readonly rotuloSituacao = ROTULO_SITUACAO;
  protected readonly classeSituacao = CLASSE_SITUACAO;
  protected readonly mes = signal(mesAtual());
  protected readonly nomeMes = computed(() => nomeDoMes(this.mes()));
  protected readonly resumo = signal<ResumoMes | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly aba = signal<Aba>('categorias');
  protected readonly abas: { id: Aba; rotulo: string }[] = [
    { id: 'categorias', rotulo: 'Gastos por categoria' },
    { id: 'proximas', rotulo: 'Próximas a pagar' },
  ];

  protected readonly vazio = computed(() => {
    const resumo = this.resumo();
    return resumo !== null && resumo.quantidade_despesas === 0 && resumo.quantidade_rendas === 0;
  });

  protected readonly quadrinhos = computed<Quadrinho[]>(() => {
    const r = this.resumo();
    if (!r) {
      return [];
    }
    return [
      { id: 'rendas', rotulo: 'Rendas', valor: r.total_rendas, tom: 'ganho' },
      { id: 'despesas', rotulo: 'Despesas', valor: r.total_despesas },
      { id: 'pagas', rotulo: 'Já pagas', valor: r.despesas_pagas },
      { id: 'a_pagar', rotulo: 'A pagar', valor: r.despesas_a_pagar },
      { id: 'saldo_atual', rotulo: 'Saldo atual', valor: r.saldo_atual, tom: this.tom(r.saldo_atual) },
    ];
  });

  constructor() {
    effect(() => {
      const mes = this.mes();
      untracked(() => this.carregar(mes));
    });
  }

  /** Sinal vem da string da API (sem conta): negativo usa a cor de perda. */
  protected tom(valor: string): 'ganho' | 'perda' | undefined {
    return valor.trim().startsWith('-') ? 'perda' : undefined;
  }

  private carregar(mes: string): void {
    this.erro.set(null);
    this.api.obter(mes).subscribe({
      next: (resumo) => this.resumo.set(resumo),
      error: (erro) => {
        this.resumo.set(null);
        this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar o resumo do mês.'));
      },
    });
  }
}
