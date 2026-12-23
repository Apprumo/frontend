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
import { lucideBanknote, lucidePencil, lucidePlus } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { mesAtual, mesCurto, mesValido, nomeDoMes } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { SeletorMes } from '../../compartilhado/seletor-mes';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Renda, ServicoRenda } from './rendas.service';
import { ResumoMes, ServicoResumoMes } from './resumo-mes.service';
import { ROTULO_TIPO_RENDA } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

/** J9 — Rendas do mês: a fixa aparece nos meses seguintes; a extra só no mês dela. */
@Component({
  selector: 'app-pagina-rendas',
  imports: [AlertaErro, RouterLink, NgIcon, HlmButtonImports, PipeDinheiro, SeletorMes, IndicadorCarregamento],
  providers: [provideIcons({ lucidePlus, lucidePencil, lucideBanknote })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-rendas.html',
})
export class PaginaRendas {
  private readonly rendasApi = inject(ServicoRenda);
  private readonly resumoApi = inject(ServicoResumoMes);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly rotuloTipo = ROTULO_TIPO_RENDA;
  protected readonly mesCurto = mesCurto;
  protected readonly mes = signal(this.mesDaRota());
  protected readonly nomeMes = computed(() => nomeDoMes(this.mes()));
  protected readonly rendas = signal<Renda[] | null>(null);
  protected readonly resumo = signal<ResumoMes | null>(null);
  protected readonly erro = signal<string | null>(null);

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
    this.rendas.set(null);
    this.rendasApi.listar(mes).subscribe({
      next: (lista) => this.rendas.set(lista),
      error: (erro) => {
        this.rendas.set([]);
        this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar as rendas.'));
      },
    });
    this.resumoApi.obter(mes).subscribe({
      next: (resumo) => this.resumo.set(resumo),
      error: () => this.resumo.set(null),
    });
  }
}
