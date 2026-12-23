import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucidePencil, lucidePlus, lucideRotateCcw, lucideWallet } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { diaEMes, mesAtual, mesValido, nomeDoMes } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { SeletorMes } from '../../compartilhado/seletor-mes';
import { etiquetaCompartilhamento } from '../amigos/rotulos';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { DespesaDoMes, ServicoDespesa } from './despesas.service';
import { ResumoMes, ServicoResumoMes } from './resumo-mes.service';
import { CLASSE_SITUACAO, ROTULO_FORMA, ROTULO_SITUACAO, SELO_SITUACAO } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

type Filtro = 'todas' | 'a_pagar' | 'pagas' | 'compartilhadas';

/** J7/J8 — Despesas do mês, com marcar paga / tirar a marca. Totais vêm da API. */
@Component({
  selector: 'app-pagina-despesas',
  imports: [AlertaErro, RouterLink, NgIcon, HlmButtonImports, PipeDinheiro, SeletorMes, IndicadorCarregamento],
  providers: [provideIcons({ lucidePlus, lucidePencil, lucideCheck, lucideRotateCcw, lucideWallet })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-despesas.html',
})
export class PaginaDespesas {
  private readonly despesasApi = inject(ServicoDespesa);
  private readonly resumoApi = inject(ServicoResumoMes);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly rotuloForma = ROTULO_FORMA;
  protected readonly rotuloSituacao = ROTULO_SITUACAO;
  protected readonly classeSituacao = CLASSE_SITUACAO;
  protected readonly selosituacao = SELO_SITUACAO;
  protected readonly diaEMes = diaEMes;
  protected readonly etiqueta = etiquetaCompartilhamento;
  protected readonly filtros: { id: Filtro; rotulo: string }[] = [
    { id: 'todas', rotulo: 'Todas' },
    { id: 'a_pagar', rotulo: 'A pagar' },
    { id: 'pagas', rotulo: 'Pagas' },
    { id: 'compartilhadas', rotulo: 'Compartilhadas' },
  ];

  protected readonly mes = signal(this.mesDaRota());
  protected readonly nomeMes = computed(() => nomeDoMes(this.mes()));
  protected readonly filtro = signal<Filtro>('todas');
  protected readonly despesas = signal<DespesaDoMes[] | null>(null);
  protected readonly resumo = signal<ResumoMes | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly ocupada = signal<string | null>(null);
  protected readonly visiveis = computed(() => {
    const lista = this.despesas() ?? [];
    const filtro = this.filtro();
    if (filtro === 'pagas') {
      return lista.filter((d) => d.situacao === 'paga');
    }
    if (filtro === 'a_pagar') {
      return lista.filter((d) => d.situacao !== 'paga');
    }
    if (filtro === 'compartilhadas') {
      return lista.filter((d) => d.compartilhamento !== null);
    }
    return lista;
  });

  constructor() {
    let primeira = true;
    effect(() => {
      const mes = this.mes();
      untracked(() => {
        this.carregar(mes);
        if (!primeira) {
          void this.router.navigate([], {
            relativeTo: this.rota,
            queryParams: { mes },
            replaceUrl: true,
          });
        }
        primeira = false;
      });
    });
  }

  private mesDaRota(): string {
    const mes = this.rota.snapshot.queryParamMap.get('mes');
    return mesValido(mes) ? mes : mesAtual();
  }

  protected carregar(mes: string): void {
    this.erro.set(null);
    this.despesas.set(null);
    this.despesasApi.listar(mes).subscribe({
      next: (lista) => this.despesas.set(lista),
      error: (erro) => {
        this.despesas.set([]);
        this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar as despesas.'));
      },
    });
    this.carregarResumo(mes);
  }

  private carregarResumo(mes: string): void {
    this.resumoApi.obter(mes).subscribe({
      next: (resumo) => this.resumo.set(resumo),
      error: () => this.resumo.set(null),
    });
  }

  protected alternarPaga(despesa: DespesaDoMes): void {
    const mes = this.mes();
    const pedido =
      despesa.situacao === 'paga'
        ? this.despesasApi.desfazerPagamento(despesa.id, mes)
        : this.despesasApi.pagar(despesa.id, mes);
    this.ocupada.set(despesa.id);
    pedido.subscribe({
      next: (atualizada) => {
        this.despesas.update((lista) =>
          (lista ?? []).map((d) => (d.id === despesa.id ? { ...d, situacao: atualizada.situacao } : d)),
        );
        this.ocupada.set(null);
        this.carregarResumo(mes);
      },
      error: (erro) => {
        this.ocupada.set(null);
        this.erro.set(mensagemDaApi(erro, 'Não foi possível atualizar a despesa.'));
      },
    });
  }
}
