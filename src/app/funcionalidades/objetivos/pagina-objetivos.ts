import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideShieldCheck } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { mesAtual, mesCurto, nomeDoMes } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { PADRAO_VALOR, valorParaApi, valorParaCampo } from '../financeiro/rotulos';
import {
  ConfirmacoesDoMes,
  Objetivo,
  ServicoObjetivo,
  Simulacao,
} from './objetivos.service';
import { CLASSE_STATUS, ROTULO_STATUS, SELO_STATUS } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

type Aba = 'meus' | 'simulador' | 'guardar';

/** J15–J17 — Objetivos em três abas: meus objetivos, simulador e guardar todo mês. */
@Component({
  selector: 'app-pagina-objetivos',
  imports: [AlertaErro, RouterLink, NgIcon, HlmButtonImports, HlmInputImports, PipeDinheiro, IndicadorCarregamento],
  providers: [provideIcons({ lucidePlus, lucideShieldCheck })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-objetivos.html',
})
export class PaginaObjetivos {
  private readonly api = inject(ServicoObjetivo);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly mesCurto = mesCurto;
  protected readonly rotuloStatus = ROTULO_STATUS;
  protected readonly classeStatus = CLASSE_STATUS;
  protected readonly selostatus = SELO_STATUS;
  protected readonly abas: { id: Aba; rotulo: string }[] = [
    { id: 'meus', rotulo: 'Meus objetivos' },
    { id: 'simulador', rotulo: 'Simulador' },
    { id: 'guardar', rotulo: 'Guardar todo mês' },
  ];
  protected readonly mes = mesAtual();
  protected readonly nomeMes = nomeDoMes(this.mes);

  protected readonly aba = signal<Aba>(this.abaDaRota());
  protected readonly objetivos = signal<Objetivo[] | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly temReserva = computed(
    () => this.objetivos()?.some((o) => o.tipo === 'reserva_emergencia') ?? false,
  );
  protected readonly ativos = computed(
    () => this.objetivos()?.filter((o) => o.status !== 'concluido') ?? [],
  );

  // Simulador: nada é salvo até "Usar estes valores".
  protected readonly renda = signal('');
  protected readonly percentuais = signal<Record<string, string>>({});
  protected readonly simulacao = signal<Simulacao | null>(null);
  protected readonly erroSimulacao = signal<string | null>(null);

  // Guardar todo mês.
  protected readonly dia = signal('5');
  protected readonly valores = signal<Record<string, string>>({});
  protected readonly confirmacoes = signal<ConfirmacoesDoMes | null>(null);
  protected readonly corrigindo = signal<string | null>(null);
  protected readonly outroValor = signal<Record<string, string>>({});
  protected readonly erroPlano = signal<string | null>(null);
  protected readonly avisoPlano = signal<string | null>(null);

  constructor() {
    this.carregarObjetivos();
    this.carregarPlano();
  }

  private abaDaRota(): Aba {
    const aba = this.rota.snapshot.queryParamMap.get('aba');
    return aba === 'simulador' || aba === 'guardar' ? aba : 'meus';
  }

  protected trocarAba(aba: Aba): void {
    this.aba.set(aba);
    void this.router.navigate([], {
      relativeTo: this.rota,
      queryParams: { aba: aba === 'meus' ? null : aba },
      replaceUrl: true,
    });
    if (aba === 'simulador' && !this.simulacao()) {
      void this.simular();
    }
  }

  private carregarObjetivos(): void {
    this.api.listar().subscribe({
      next: (resposta) => this.objetivos.set(resposta.objetivos),
      error: (erro) => {
        this.objetivos.set([]);
        this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar os objetivos.'));
      },
    });
  }

  private carregarPlano(): void {
    this.api.plano().subscribe({
      next: (plano) => {
        this.dia.set(String(plano.dia_lembrete));
        this.valores.set(
          Object.fromEntries(
            plano.itens.map((i) => [i.objetivo.id, valorParaCampo(i.valor_planejado)]),
          ),
        );
      },
      error: () => undefined,
    });
    this.api.confirmacoes(this.mes).subscribe({
      next: (c) => this.confirmacoes.set(c),
      error: () => this.confirmacoes.set(null),
    });
  }

  protected mudarPercentual(id: string, valor: string): void {
    this.percentuais.update((atual) => ({ ...atual, [id]: valor }));
  }

  protected mudarValor(id: string, valor: string): void {
    this.valores.update((atual) => ({ ...atual, [id]: valor }));
  }

  protected mudarOutroValor(id: string, valor: string): void {
    this.outroValor.update((atual) => ({ ...atual, [id]: valor }));
  }

  async simular(): Promise<void> {
    this.erroSimulacao.set(null);
    const itens = this.ativos().map((o) => ({
      objetivo: o.id,
      percentual: (this.percentuais()[o.id] || '0').replace(',', '.'),
    }));
    const renda = this.renda().trim();
    if (renda && !PADRAO_VALOR.test(renda)) {
      this.erroSimulacao.set('Renda inválida. Use só números, ex.: 5000,00.');
      return;
    }
    try {
      const resultado = await firstValueFrom(
        this.api.simular(itens, renda ? valorParaApi(renda) : null),
      );
      this.simulacao.set(resultado);
      if (!renda) {
        this.renda.set(valorParaCampo(resultado.renda));
      }
    } catch (erro) {
      this.erroSimulacao.set(mensagemDaApi(erro, 'Não foi possível simular.'));
    }
  }

  async usarSimulacao(): Promise<void> {
    const simulacao = this.simulacao();
    if (!simulacao) {
      return;
    }
    const itens = simulacao.itens.map((i) => ({
      objetivo: i.objetivo.id,
      valor_planejado: i.valor_mes,
    }));
    await this.salvarItens(itens, null);
    this.trocarAba('guardar');
  }

  async salvarPlano(): Promise<void> {
    const dia = Number(this.dia());
    if (!Number.isInteger(dia) || dia < 1 || dia > 28) {
      this.erroPlano.set('Escolha um dia de 1 a 28.');
      return;
    }
    const itens = [];
    for (const objetivo of this.ativos()) {
      const texto = (this.valores()[objetivo.id] ?? '').trim();
      if (!texto) {
        continue;
      }
      if (!PADRAO_VALOR.test(texto)) {
        this.erroPlano.set(`Valor inválido em ${objetivo.nome}.`);
        return;
      }
      itens.push({ objetivo: objetivo.id, valor_planejado: valorParaApi(texto) });
    }
    await this.salvarItens(itens, dia);
  }

  private async salvarItens(
    itens: { objetivo: string; valor_planejado: string }[],
    dia: number | null,
  ): Promise<void> {
    this.erroPlano.set(null);
    this.avisoPlano.set(null);
    try {
      const plano = await firstValueFrom(this.api.salvarPlano(dia, itens));
      this.dia.set(String(plano.dia_lembrete));
      this.valores.set(
        Object.fromEntries(
          plano.itens.map((i) => [i.objetivo.id, valorParaCampo(i.valor_planejado)]),
        ),
      );
      this.avisoPlano.set('Plano salvo.');
      this.confirmacoes.set(await firstValueFrom(this.api.confirmacoes(this.mes)));
      this.carregarObjetivos();
    } catch (erro) {
      this.erroPlano.set(mensagemDaApi(erro, 'Não foi possível salvar o plano.'));
    }
  }

  async responder(
    objetivo: string,
    situacao: 'confirmado' | 'outro_valor' | 'nao_enviado',
  ): Promise<void> {
    this.erroPlano.set(null);
    let valor: string | undefined;
    if (situacao === 'outro_valor') {
      const texto = (this.outroValor()[objetivo] ?? '').trim();
      if (!PADRAO_VALOR.test(texto)) {
        this.erroPlano.set('Informe o valor que você enviou.');
        return;
      }
      valor = valorParaApi(texto);
    }
    try {
      this.confirmacoes.set(
        await firstValueFrom(this.api.confirmar(objetivo, this.mes, situacao, valor)),
      );
      this.corrigindo.set(null);
      this.carregarObjetivos();
    } catch (erro) {
      this.erroPlano.set(mensagemDaApi(erro, 'Não foi possível registrar.'));
    }
  }
}
