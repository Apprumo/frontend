import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { Observable } from 'rxjs';

import { diaEMes, mesCurto } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { ParcelasDaCompra, ServicoParcelamento, SituacaoParcela } from './parcelas.service';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

const ROTULO: Record<SituacaoParcela, string> = {
  paga: 'Paga',
  atrasada: 'Atrasada',
  proxima: 'Próxima parcela',
  futura: 'Parcela futura',
};

const CLASSE: Record<SituacaoParcela, string> = {
  paga: 'apprumo-ganho',
  atrasada: 'apprumo-perda',
  proxima: 'text-primary',
  futura: 'text-muted-foreground',
};

const SELO: Record<SituacaoParcela, string> = {
  paga: 'apprumo-selo-sucesso',
  atrasada: 'apprumo-selo-perigo',
  proxima: 'apprumo-selo-primaria',
  futura: 'apprumo-selo-neutro',
};

/** J14 — Parcelas de uma compra. Pagas uma a uma, sempre a primeira em aberto (§5.3). */
@Component({
  selector: 'app-pagina-parcelas',
  imports: [AlertaErro, RouterLink, HlmButtonImports, PipeDinheiro, IndicadorCarregamento],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-parcelas.html',
})
export class PaginaParcelas {
  private readonly api = inject(ServicoParcelamento);
  private readonly rota = inject(ActivatedRoute);

  protected readonly id = this.rota.snapshot.paramMap.get('id') ?? '';
  protected readonly rotulo = ROTULO;
  protected readonly classe = CLASSE;
  protected readonly selo = SELO;
  protected readonly diaEMes = diaEMes;
  protected readonly mesCurto = mesCurto;
  protected readonly dados = signal<ParcelasDaCompra | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly ocupado = signal(false);
  protected readonly temAberta = computed(
    () => this.dados()?.parcelas.some((p) => p.situacao !== 'paga') ?? false,
  );
  protected readonly temPaga = computed(() => (this.dados()?.pagas ?? 0) > 0);

  constructor() {
    this.executar(this.api.listar(this.id), 'Compra parcelada não encontrada.');
  }

  protected pagarProxima(): void {
    this.executar(this.api.pagarProxima(this.id), 'Não foi possível pagar a parcela.');
  }

  protected desfazerUltima(): void {
    this.executar(this.api.desfazerUltima(this.id), 'Não foi possível desfazer.');
  }

  private executar(pedido: Observable<ParcelasDaCompra>, padrao: string): void {
    this.ocupado.set(true);
    this.erro.set(null);
    pedido.subscribe({
      next: (dados) => {
        this.dados.set(dados);
        this.ocupado.set(false);
      },
      error: (erro) => {
        this.ocupado.set(false);
        this.erro.set(mensagemDaApi(erro, padrao));
      },
    });
  }
}
