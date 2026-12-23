import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideUpload } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { diaEMes, mesAtual, mesValido } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { SeletorMes } from '../../compartilhado/seletor-mes';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Cartao, ServicoCartao } from '../cartoes/cartoes.service';
import { ContaBancaria, ServicoContas, textoFormatos } from '../contas/contas.service';
import { AjustePlanilha } from './ajuste-planilha';
import { AlertaErro } from '../../compartilhado/alerta-erro';
import {
  Importacao,
  MapeamentoPlanilha,
  ModeloPlanilha,
  PreviaPlanilha,
  ServicoImportacoes,
  TipoImportacao,
} from './importacoes.service';

function ultimoDiaDo(mes: string): string {
  const [ano, numero] = mes.split('-').map(Number);
  const dia = new Date(ano, numero, 0).getDate();
  return `${mes}-${String(dia).padStart(2, '0')}`;
}

/** J29, etapa 1 — Enviar o extrato, a fatura ou a planilha do Excel. O arquivo é lido e descartado. */
@Component({
  selector: 'app-pagina-importar',
  imports: [AlertaErro, RouterLink, NgIcon, HlmButtonImports, HlmInputImports, PipeDinheiro, AjustePlanilha, SeletorMes],
  providers: [provideIcons({ lucideUpload })],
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

  // Planilha: prévia, ajuste de colunas e modelos salvos.
  protected readonly previa = signal<PreviaPlanilha | null>(null);
  protected readonly lendoPrevia = signal(false);
  protected readonly ajustando = signal(false);
  /** Como ler: o ajuste que a pessoa edita ou o do modelo reconhecido. */
  protected readonly ajuste = signal<MapeamentoPlanilha | null>(null);
  /** Ajuste que gerou o resultado na tela (para avisar que mudou). */
  private readonly ajusteDoResultado = signal('');
  protected readonly resultadoDesatualizado = computed(
    () => this.ajustando() && JSON.stringify(this.ajuste()) !== this.ajusteDoResultado(),
  );
  protected readonly salvarModelo = signal(false);
  readonly nomeModelo = signal('');
  protected readonly modelos = signal<ModeloPlanilha[]>([]);

  /** Só mostra "Ler e revisar" quando tudo que é obrigatório para o tipo escolhido está preenchido. */
  protected readonly podeEnviar = computed(() => {
    if (this.tipo() !== 'planilha' && !this.origem()) {
      return false;
    }
    if (this.modoPeriodo() === 'mes' && !mesValido(this.mes())) {
      return false;
    }
    if (this.modoPeriodo() === 'datas' && (!this.inicio() || !this.fim())) {
      return false;
    }
    if (!this.arquivo()) {
      return false;
    }
    if (this.tipo() === 'planilha' && this.ajustando() && this.salvarModelo() && !this.nomeModelo().trim()) {
      return false;
    }
    return true;
  });

  constructor() {
    this.contasApi.listar().subscribe({ next: (r) => this.contas.set(r.contas), error: () => undefined });
    this.cartoesApi.listar().subscribe({ next: (l) => this.cartoes.set(l), error: () => undefined });
    this.api.historico().subscribe({
      next: (r) => this.historico.set(r.importacoes),
      error: () => undefined,
    });
    this.carregarModelos();
  }

  private carregarModelos(): void {
    this.api.modelos().subscribe({ next: (r) => this.modelos.set(r.modelos), error: () => undefined });
  }

  /** Lê a planilha na API: sozinha (ou por modelo salvo) ou com o ajuste enviado. */
  protected async carregarPrevia(ajuste: MapeamentoPlanilha | null = null, semModelo = false): Promise<void> {
    const arquivo = this.arquivo();
    if (!arquivo || this.tipo() !== 'planilha') {
      return;
    }
    this.erro.set(null);
    this.lendoPrevia.set(true);
    try {
      const previa = await firstValueFrom(this.api.previaPlanilha(arquivo, ajuste, semModelo));
      this.previa.set(previa);
      if (previa.usando === 'automatico' && previa.resultado.quantidade === 0) {
        // Não reconheceu: já abre o ajuste com o melhor palpite.
        this.abrirAjuste(previa.sugestao);
      } else if (previa.mapeamento) {
        this.ajuste.set(previa.mapeamento);
      } else {
        this.ajuste.set(null);
      }
      this.ajusteDoResultado.set(JSON.stringify(this.ajuste()));
    } catch (erro) {
      this.erro.set(mensagemDaApi(erro, 'Não foi possível ler a planilha.'));
    } finally {
      this.lendoPrevia.set(false);
    }
  }

  protected abrirAjuste(inicial?: MapeamentoPlanilha): void {
    const previa = this.previa();
    this.ajuste.set(inicial ?? this.ajuste() ?? previa?.mapeamento ?? previa?.sugestao ?? null);
    this.ajustando.set(true);
  }

  /** Volta para a leitura automática (sem ajuste nem modelo). */
  protected lerSozinho(): void {
    this.ajustando.set(false);
    this.ajuste.set(null);
    this.salvarModelo.set(false);
    void this.carregarPrevia(null, true);
  }

  protected verResultado(): void {
    void this.carregarPrevia(this.ajuste());
  }

  protected async excluirModelo(modelo: ModeloPlanilha): Promise<void> {
    try {
      await firstValueFrom(this.api.excluirModelo(modelo.id));
      this.carregarModelos();
    } catch (erro) {
      this.erro.set(mensagemDaApi(erro, 'Não foi possível excluir o modelo.'));
    }
  }

  protected dataCurta(iso: string): string {
    return iso.split('-').reverse().join('/');
  }

  protected mudarTipo(tipo: TipoImportacao): void {
    this.tipo.set(tipo);
    this.origem.set('');
    if (tipo === 'planilha') {
      this.modoPeriodo.set('tudo');
      void this.carregarPrevia();
    } else if (this.modoPeriodo() === 'tudo') {
      this.modoPeriodo.set('mes');
    }
  }

  protected escolherArquivo(lista: FileList | null): void {
    this.arquivo.set(lista && lista.length > 0 ? lista[0] : null);
    this.previa.set(null);
    this.ajuste.set(null);
    this.ajustando.set(false);
    void this.carregarPrevia();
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
    const planilha = this.tipo() === 'planilha';
    const nomeModelo = this.nomeModelo().trim();
    if (planilha && this.ajustando() && this.salvarModelo() && !nomeModelo) {
      this.erro.set('Dê um nome ao modelo ou desmarque “Salvar como modelo”.');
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
          mapeamento: planilha ? this.ajuste() : null,
          nomeModelo: planilha && this.ajustando() && this.salvarModelo() ? nomeModelo : undefined,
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
