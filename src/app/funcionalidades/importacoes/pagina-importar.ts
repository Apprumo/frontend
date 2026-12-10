import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { diaEMes, mesAtual, mesValido } from '../../compartilhado/mes';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Cartao, ServicoCartao } from '../cartoes/cartoes.service';
import { ContaBancaria, ServicoContas, textoFormatos } from '../contas/contas.service';
import { Importacao, ServicoImportacoes, TipoImportacao } from './importacoes.service';

function ultimoDiaDo(mes: string): string {
  const [ano, numero] = mes.split('-').map(Number);
  const dia = new Date(ano, numero, 0).getDate();
  return `${mes}-${String(dia).padStart(2, '0')}`;
}

/** J29, etapa 1 — Enviar o extrato, a fatura ou a planilha do Excel. O arquivo é lido e descartado. */
@Component({
  selector: 'app-pagina-importar',
  imports: [RouterLink, HlmButtonImports, HlmInputImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-importar.html',
})
export class PaginaImportar {
  private readonly api = inject(ServicoImportacoes);
  private readonly contasApi = inject(ServicoContas);
  private readonly cartoesApi = inject(ServicoCartao);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);

  protected readonly diaEMes = diaEMes;
  protected readonly formatos = textoFormatos;
  readonly tipo = signal<TipoImportacao>('conta');
  readonly origem = signal(this.rota.snapshot.queryParamMap.get('conta') ?? '');
  /** `tudo`: só na planilha — importa todas as datas do arquivo. */
  readonly modoPeriodo = signal<'mes' | 'datas' | 'tudo'>('mes');
  readonly mes = signal(mesAtual());
  readonly inicio = signal('');
  readonly fim = signal('');
  readonly arquivo = signal<File | null>(null);
  protected readonly arrastando = signal(false);
  protected readonly enviando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly contas = signal<ContaBancaria[]>([]);
  protected readonly cartoes = signal<Cartao[]>([]);
  protected readonly historico = signal<Importacao[]>([]);
  protected readonly contaEscolhida = computed(
    () => this.contas().find((c) => c.id === this.origem()) ?? null,
  );

  constructor() {
    this.contasApi.listar().subscribe({ next: (r) => this.contas.set(r.contas), error: () => undefined });
    this.cartoesApi.listar().subscribe({ next: (l) => this.cartoes.set(l), error: () => undefined });
    this.api.historico().subscribe({
      next: (r) => this.historico.set(r.importacoes),
      error: () => undefined,
    });
  }

  protected mudarTipo(tipo: TipoImportacao): void {
    this.tipo.set(tipo);
    this.origem.set('');
    if (tipo === 'planilha') {
      this.modoPeriodo.set('tudo');
    } else if (this.modoPeriodo() === 'tudo') {
      this.modoPeriodo.set('mes');
    }
  }

  protected escolherArquivo(lista: FileList | null): void {
    this.arquivo.set(lista && lista.length > 0 ? lista[0] : null);
  }

  protected soltar(evento: DragEvent): void {
    evento.preventDefault();
    this.arrastando.set(false);
    this.escolherArquivo(evento.dataTransfer?.files ?? null);
  }

  async enviar(): Promise<void> {
    this.erro.set(null);
    const arquivo = this.arquivo();
    if (this.tipo() !== 'planilha' && !this.origem()) {
      this.erro.set(this.tipo() === 'conta' ? 'Escolha a conta.' : 'Escolha o cartão.');
      return;
    }
    let inicio = this.inicio();
    let fim = this.fim();
    if (this.modoPeriodo() === 'tudo') {
      inicio = '';
      fim = '';
    } else if (this.modoPeriodo() === 'mes') {
      if (!mesValido(this.mes())) {
        this.erro.set('Escolha o mês.');
        return;
      }
      inicio = `${this.mes()}-01`;
      fim = ultimoDiaDo(this.mes());
    }
    if (this.modoPeriodo() !== 'tudo' && (!inicio || !fim)) {
      this.erro.set('Informe o período.');
      return;
    }
    if (!arquivo) {
      this.erro.set(this.tipo() === 'planilha' ? 'Escolha a planilha.' : 'Escolha o arquivo do extrato.');
      return;
    }
    this.enviando.set(true);
    try {
      const importacao = await firstValueFrom(
        this.api.enviar({
          tipo: this.tipo(),
          origem: this.origem(),
          periodoInicio: inicio,
          periodoFim: fim,
          arquivo,
        }),
      );
      await this.router.navigate(['/importar/revisar', importacao.id]);
    } catch (erro) {
      this.erro.set(mensagemDaApi(erro, 'Não foi possível ler o arquivo.'));
    } finally {
      this.enviando.set(false);
    }
  }
}
