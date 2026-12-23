import { ChangeDetectionStrategy, Component, computed, inject, OnDestroy, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideMonitor, lucideMoon, lucideSun } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import {
  APARENCIA_PADRAO,
  Aparencia,
  CONTRASTE_MINIMO,
  contrasteComBranco,
  ehCorHex,
  gerarCoresGraficos,
  ModoTema,
  PALETAS_PRONTAS,
  PaletaPronta,
  QUANTIDADE_CORES_GRAFICOS,
  ServicoTema,
} from '../../nucleo/servico-tema';
import { mensagemDaApi } from './mensagem-api';
import { ServicoPreferencias } from './preferencias.service';
import { AlertaErro } from '../../compartilhado/alerta-erro';

/** Cor inicial da personalizada quando não dá para ler a primária atual do CSS. */
const COR_PERSONALIZADA_INICIAL = '#1A4596';

export type EscolhaSaida = 'salvar' | 'sair' | 'continuar';

/**
 * J22 — Aparência. Cada escolha vale na hora no app inteiro (prévia), mas só vai para a conta
 * ao salvar. Sair com mudança pendente abre o aviso (salvar, sair sem salvar, continuar).
 */
@Component({
  selector: 'app-pagina-aparencia',
  imports: [AlertaErro, NgIcon, HlmButtonImports, HlmInputImports, CaixaDialogo],
  providers: [provideIcons({ lucideCheck, lucideSun, lucideMoon, lucideMonitor })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:beforeunload)': 'avisarAntesDeFechar($event)' },
  templateUrl: './pagina-aparencia.html',
  styleUrl: './pagina-aparencia.css',
})
export class PaginaAparencia implements OnDestroy {
  private readonly tema = inject(ServicoTema);
  private readonly preferencias = inject(ServicoPreferencias);
  private resolverSaida: ((pode: boolean) => void) | null = null;

  protected readonly paletas = PALETAS_PRONTAS;
  protected readonly modos: { id: ModoTema; rotulo: string; icone: string }[] = [
    { id: 'claro', rotulo: 'Claro', icone: 'lucideSun' },
    { id: 'escuro', rotulo: 'Escuro', icone: 'lucideMoon' },
    { id: 'sistema', rotulo: 'Seguir o sistema', icone: 'lucideMonitor' },
  ];
  protected readonly indicesGraficos = Array.from({ length: QUANTIDADE_CORES_GRAFICOS }, (_, i) => i);

  protected readonly atual = this.tema.atual;
  protected readonly emEdicao = this.tema.emEdicao;
  protected readonly salvando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly avisoSaida = signal(false);

  protected readonly corPersonalizada = computed(
    () => this.atual().cor_primaria ?? COR_PERSONALIZADA_INICIAL,
  );
  protected readonly coresGraficos = computed(() => {
    const atual = this.atual();
    return atual.cores_graficos.length === QUANTIDADE_CORES_GRAFICOS
      ? atual.cores_graficos
      : gerarCoresGraficos(this.corPersonalizada());
  });
  protected readonly contraste = computed(() => contrasteComBranco(this.corPersonalizada()));
  protected readonly contrasteTexto = computed(() =>
    this.contraste().toLocaleString('pt-BR', { maximumFractionDigits: 1 }),
  );
  protected readonly contrasteOk = computed(() => this.contraste() >= CONTRASTE_MINIMO);

  protected mudar(parcial: Partial<Aparencia>): void {
    this.erro.set(null);
    this.tema.previsualizar({ ...this.tema.atual(), ...parcial });
  }

  protected escolherModo(modo: ModoTema): void {
    this.mudar({ modo });
  }

  protected escolherPaleta(paleta: PaletaPronta): void {
    this.mudar({ paleta, cor_primaria: null, cores_graficos: [] });
  }

  protected escolherPersonalizada(): void {
    if (this.atual().paleta === 'personalizada') {
      return;
    }
    const cor = this.tema.primariaAtual() ?? COR_PERSONALIZADA_INICIAL;
    this.mudar({ paleta: 'personalizada', cor_primaria: cor, cores_graficos: [] });
  }

  protected mudarCorPrimaria(valor: string): void {
    const cor = valor.trim();
    if (ehCorHex(cor)) {
      this.mudar({ cor_primaria: cor.toUpperCase() });
    }
  }

  protected mudarCorGrafico(indice: number, valor: string): void {
    if (!ehCorHex(valor)) {
      return;
    }
    const cores = [...this.coresGraficos()];
    cores[indice] = valor.toUpperCase();
    this.mudar({ cores_graficos: cores });
  }

  protected gerarGraficos(): void {
    this.mudar({ cores_graficos: gerarCoresGraficos(this.corPersonalizada()) });
  }

  protected restaurarPadrao(): void {
    this.erro.set(null);
    this.tema.previsualizar({ ...APARENCIA_PADRAO });
  }

  protected descartar(): void {
    this.erro.set(null);
    this.tema.descartar();
  }

  async salvar(): Promise<boolean> {
    const aparencia = this.tema.atual();
    if (aparencia.paleta === 'personalizada' && !this.contrasteOk()) {
      this.erro.set(
        `Essa cor tem contraste ${this.contrasteTexto()}:1 com o texto branco dos botões. ` +
          'O mínimo é 4,5:1: escolha um tom mais escuro.',
      );
      return false;
    }
    this.salvando.set(true);
    this.erro.set(null);
    try {
      const resposta = await firstValueFrom(this.preferencias.salvarAparencia(aparencia));
      this.tema.confirmarSalvo(resposta);
      return true;
    } catch (erro) {
      this.erro.set(mensagemDaApi(erro, 'Não foi possível salvar a aparência.'));
      return false;
    } finally {
      this.salvando.set(false);
    }
  }

  /** Usado pela guarda da rota: com mudança pendente, pergunta antes de sair. */
  podeSair(): boolean | Promise<boolean> {
    if (!this.tema.emEdicao()) {
      this.tema.descartar();
      return true;
    }
    this.avisoSaida.set(true);
    return new Promise<boolean>((resolver) => {
      this.resolverSaida = resolver;
    });
  }

  async responderSaida(escolha: EscolhaSaida): Promise<void> {
    let pode = false;
    if (escolha === 'salvar') {
      pode = await this.salvar();
    } else if (escolha === 'sair') {
      this.tema.descartar();
      pode = true;
    }
    this.avisoSaida.set(false);
    this.resolverSaida?.(pode);
    this.resolverSaida = null;
  }

  avisarAntesDeFechar(evento: BeforeUnloadEvent): void {
    if (this.tema.emEdicao()) {
      evento.preventDefault();
    }
  }

  ngOnDestroy(): void {
    this.tema.descartar();
    this.resolverSaida?.(false);
  }
}
