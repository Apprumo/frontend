import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePencil } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom, Observable } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { diaEMes, hojeIso } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { PADRAO_VALOR, valorParaApi } from '../financeiro/rotulos';
import { AtivoComHistorico, ServicoInvestimento } from './investimentos.service';
import { classeResultado, ROTULO_MOVIMENTACAO, ROTULO_TIPO_ATIVO } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

type Acao = 'aporte' | 'resgate' | 'atualizacao' | 'encerrar' | 'excluir';

const TITULO: Record<Acao, string> = {
  aporte: 'Aportar',
  resgate: 'Resgatar',
  atualizacao: 'Atualizar valor',
  encerrar: 'Encerrar ativo',
  excluir: 'Excluir ativo',
};

/** J19 — Posição, histórico e movimentações do ativo. Resultado e rentabilidade vêm da API. */
@Component({
  selector: 'app-pagina-investimento',
  imports: [AlertaErro, RouterLink, NgIcon, HlmButtonImports, HlmInputImports, PipeDinheiro, CaixaDialogo, IndicadorCarregamento],
  providers: [provideIcons({ lucidePencil })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-investimento.html',
})
export class PaginaInvestimento {
  private readonly api = inject(ServicoInvestimento);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id') ?? '';
  protected readonly rotuloTipo = ROTULO_TIPO_ATIVO;
  protected readonly rotuloMovimentacao = ROTULO_MOVIMENTACAO;
  protected readonly classeResultado = classeResultado;
  protected readonly diaEMes = diaEMes;
  protected readonly hoje = hojeIso();

  protected readonly ativo = signal<AtivoComHistorico | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);

  protected readonly acao = signal<Acao | null>(null);
  protected readonly titulo = computed(() => {
    const acao = this.acao();
    return acao ? TITULO[acao] : '';
  });
  protected readonly valor = signal('');
  protected readonly data = signal('');
  protected readonly tiraDoSaldo = signal(true);
  protected readonly erroAcao = signal<string | null>(null);
  protected readonly ocupado = signal(false);

  constructor() {
    this.api.obter(this.id).subscribe({
      next: (ativo) => this.ativo.set(ativo),
      error: (erro) => this.erro.set(mensagemDaApi(erro, 'Ativo não encontrado.')),
    });
  }

  protected abrir(acao: Acao): void {
    this.acao.set(acao);
    this.valor.set('');
    this.data.set(this.hoje);
    this.tiraDoSaldo.set(true);
    this.erroAcao.set(null);
  }

  async confirmar(): Promise<void> {
    const acao = this.acao();
    if (!acao) {
      return;
    }
    if (acao === 'excluir') {
      await this.excluir();
      return;
    }
    let pedido: Observable<AtivoComHistorico>;
    if (acao === 'encerrar') {
      pedido = this.api.encerrar(this.id);
    } else {
      const texto = this.valor().trim();
      if (!PADRAO_VALOR.test(texto)) {
        this.erroAcao.set('Informe o valor, ex.: 150,00.');
        return;
      }
      const valor = valorParaApi(texto);
      const data = this.data() || undefined;
      pedido =
        acao === 'aporte'
          ? this.api.aportar(this.id, valor, this.tiraDoSaldo(), data)
          : acao === 'resgate'
            ? this.api.resgatar(this.id, valor, data)
            : this.api.atualizar(this.id, valor, data);
    }
    this.ocupado.set(true);
    try {
      const atualizado = await firstValueFrom(pedido);
      this.ativo.set(atualizado);
      this.aviso.set(atualizado.mensagem);
      this.acao.set(null);
    } catch (erro) {
      this.erroAcao.set(mensagemDaApi(erro, 'Não foi possível registrar.'));
    } finally {
      this.ocupado.set(false);
    }
  }

  private async excluir(): Promise<void> {
    try {
      await firstValueFrom(this.api.excluir(this.id));
      this.acao.set(null);
      await this.router.navigate(['/investimentos']);
    } catch (erro) {
      this.erroAcao.set(mensagemDaApi(erro, 'Não foi possível excluir.'));
    }
  }
}
