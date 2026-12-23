import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePencil, lucidePiggyBank } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { diaEMes, mesCurto } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { PADRAO_VALOR, valorParaApi } from '../financeiro/rotulos';
import { ObjetivoComHistorico, ServicoObjetivo } from './objetivos.service';
import { CLASSE_STATUS, MODELOS_RESERVA, ROTULO_STATUS, SELO_STATUS } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

const ORIGEM: Record<string, string> = {
  manual: '',
  guardar_todo_mes: 'guardar todo mês',
  exclusao: 'exclusão',
  saldo_inicial: 'já guardado antes',
};

/** J15 — Detalhe do objetivo: guardar, resgatar, histórico. Números vêm da API. */
@Component({
  selector: 'app-pagina-objetivo',
  imports: [AlertaErro, RouterLink, NgIcon, HlmButtonImports, HlmInputImports, PipeDinheiro, CaixaDialogo, IndicadorCarregamento],
  providers: [provideIcons({ lucidePencil, lucidePiggyBank })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-objetivo.html',
})
export class PaginaObjetivo {
  private readonly api = inject(ServicoObjetivo);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id') ?? '';
  protected readonly mesCurto = mesCurto;
  protected readonly diaEMes = diaEMes;
  protected readonly origem = ORIGEM;
  protected readonly rotuloStatus = ROTULO_STATUS;
  protected readonly classeStatus = CLASSE_STATUS;
  protected readonly selostatus = SELO_STATUS;

  protected readonly objetivo = signal<ObjetivoComHistorico | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly erroValor = signal<string | null>(null);
  protected readonly valor = signal('');
  protected readonly jaGuardado = signal(false);
  protected readonly resgateAberto = signal(false);
  protected readonly valorResgate = signal('');
  protected readonly erroResgate = signal<string | null>(null);
  protected readonly exclusaoAberta = signal(false);
  protected readonly ocupado = signal(false);

  constructor() {
    this.api.obter(this.id).subscribe({
      next: (objetivo) => this.objetivo.set(objetivo),
      error: (erro) => this.erro.set(mensagemDaApi(erro, 'Objetivo não encontrado.')),
    });
  }

  protected rotuloModelo(modelo: string | null): string {
    return MODELOS_RESERVA.find((m) => m.id === modelo)?.rotulo ?? '';
  }

  async guardar(): Promise<void> {
    const texto = this.valor().trim();
    if (!PADRAO_VALOR.test(texto)) {
      this.erroValor.set('Informe o valor, ex.: 150,00.');
      return;
    }
    this.erroValor.set(null);
    this.ocupado.set(true);
    try {
      this.objetivo.set(await firstValueFrom(this.api.aportar(this.id, valorParaApi(texto), !this.jaGuardado())));
      this.valor.set('');
      this.jaGuardado.set(false);
    } catch (erro) {
      this.erroValor.set(mensagemDaApi(erro, 'Não foi possível guardar.'));
    } finally {
      this.ocupado.set(false);
    }
  }

  async resgatar(): Promise<void> {
    const texto = this.valorResgate().trim();
    if (!PADRAO_VALOR.test(texto)) {
      this.erroResgate.set('Informe o valor, ex.: 150,00.');
      return;
    }
    try {
      this.objetivo.set(await firstValueFrom(this.api.resgatar(this.id, valorParaApi(texto))));
      this.resgateAberto.set(false);
      this.valorResgate.set('');
      this.erroResgate.set(null);
    } catch (erro) {
      this.erroResgate.set(mensagemDaApi(erro, 'Não foi possível resgatar.'));
    }
  }

  async excluir(): Promise<void> {
    try {
      await firstValueFrom(this.api.excluir(this.id));
      this.exclusaoAberta.set(false);
      await this.router.navigate(['/objetivos']);
    } catch (erro) {
      this.exclusaoAberta.set(false);
      this.erro.set(mensagemDaApi(erro, 'Não foi possível excluir.'));
    }
  }
}
