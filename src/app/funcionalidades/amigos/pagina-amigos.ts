import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideUserPlus } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { CaixaDialogo } from '../../compartilhado/caixa-dialogo';
import { diaEMes, hojeIso } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Categoria, ServicoCategoria } from '../financeiro/categorias.service';
import { PADRAO_VALOR, valorParaApi, valorParaCampo } from '../financeiro/rotulos';
import {
  DespesasComAmigo,
  ListaAmigos,
  PedidoEnviado,
  PedidoRecebido,
  ServicoAmigos,
} from './amigos.service';
import { ROTULO_DIVISAO, ROTULO_PARTICIPACAO } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

type Aba = 'saldos' | 'reconhecer' | 'aguardando';
type Modal = 'convite' | 'acerto' | 'remover' | null;

/** J26, J27 — Amigos: saldos, pedidos para reconhecer, aguardando e acertos. */
@Component({
  selector: 'app-pagina-amigos',
  imports: [AlertaErro, RouterLink, NgIcon, HlmButtonImports, HlmInputImports, PipeDinheiro, CaixaDialogo, IndicadorCarregamento],
  providers: [provideIcons({ lucideUserPlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-amigos.html',
})
export class PaginaAmigos {
  private readonly api = inject(ServicoAmigos);
  private readonly categoriasApi = inject(ServicoCategoria);

  protected readonly diaEMes = diaEMes;
  protected readonly hoje = hojeIso();
  protected readonly rotuloDivisao = ROTULO_DIVISAO;
  protected readonly rotuloParticipacao = ROTULO_PARTICIPACAO;
  protected readonly abas: { id: Aba; rotulo: string }[] = [
    { id: 'saldos', rotulo: 'Amigos e saldos' },
    { id: 'reconhecer', rotulo: 'Para você reconhecer' },
    { id: 'aguardando', rotulo: 'Aguardando os amigos' },
  ];

  protected readonly aba = signal<Aba>('saldos');
  protected readonly lista = signal<ListaAmigos | null>(null);
  protected readonly recebidos = signal<PedidoRecebido[]>([]);
  protected readonly enviados = signal<PedidoEnviado[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly categoriaEscolhida = signal<Record<string, string>>({});
  protected readonly erro = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);

  protected readonly escolhido = signal<string | null>(null);
  protected readonly detalhe = signal<DespesasComAmigo | null>(null);

  protected readonly modal = signal<Modal>(null);
  protected readonly email = signal('');
  protected readonly valorAcerto = signal('');
  protected readonly dataAcerto = signal(this.hoje);
  protected readonly erroModal = signal<string | null>(null);

  protected readonly amigoEscolhido = computed(
    () => this.lista()?.amigos.find((a) => a.id === this.escolhido()) ?? null,
  );

  constructor() {
    this.carregar();
    this.categoriasApi.listar().subscribe({
      next: (lista) => this.categorias.set(lista),
      error: () => this.categorias.set([]),
    });
  }

  private carregar(): void {
    this.api.listar().subscribe({
      next: (lista) => this.lista.set(lista),
      error: (erro) => this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar os amigos.')),
    });
    this.api.recebidas().subscribe({
      next: (r) => {
        this.recebidos.set(r.pedidos);
        this.categoriaEscolhida.set(
          Object.fromEntries(r.pedidos.map((p) => [p.id, p.categoria_sugerida?.id ?? ''])),
        );
      },
      error: () => this.recebidos.set([]),
    });
    this.api.enviadas().subscribe({
      next: (r) => this.enviados.set(r.pedidos),
      error: () => this.enviados.set([]),
    });
  }

  private async executar(acao: Promise<{ mensagem: string }>): Promise<boolean> {
    this.erro.set(null);
    try {
      const resposta = await acao;
      this.aviso.set(resposta.mensagem);
      this.carregar();
      return true;
    } catch (erro) {
      this.erro.set(mensagemDaApi(erro, 'Não foi possível concluir.'));
      return false;
    }
  }

  protected escolher(id: string): void {
    this.escolhido.set(id);
    this.detalhe.set(null);
    this.api.despesasCom(id).subscribe({
      next: (d) => this.detalhe.set(d),
      error: (erro) => this.erro.set(mensagemDaApi(erro, 'Amigo não encontrado.')),
    });
  }

  protected abrir(modal: Modal): void {
    this.erroModal.set(null);
    this.email.set('');
    this.dataAcerto.set(this.hoje);
    const devido = this.detalhe()?.te_deve;
    this.valorAcerto.set(devido && devido !== '0.00' ? valorParaCampo(devido) : '');
    this.modal.set(modal);
  }

  async convidar(): Promise<void> {
    const email = this.email().trim();
    if (!email.includes('@')) {
      this.erroModal.set('Informe o e-mail da conta do amigo no Apprumo.');
      return;
    }
    try {
      const resposta = await firstValueFrom(this.api.convidar(email));
      this.aviso.set(resposta.mensagem);
      this.modal.set(null);
      this.carregar();
    } catch (erro) {
      this.erroModal.set(mensagemDaApi(erro, 'Não foi possível enviar o convite.'));
    }
  }

  async responderConvite(id: string, acao: 'aceitar' | 'recusar' | 'cancelar'): Promise<void> {
    await this.executar(firstValueFrom(this.api.responderConvite(id, acao)));
  }

  async acertar(): Promise<void> {
    const id = this.escolhido();
    const texto = this.valorAcerto().trim();
    if (!id) {
      return;
    }
    if (!PADRAO_VALOR.test(texto)) {
      this.erroModal.set('Informe o valor, ex.: 50,00.');
      return;
    }
    try {
      const detalhe = await firstValueFrom(
        this.api.acertar(id, valorParaApi(texto), this.dataAcerto() || undefined),
      );
      this.detalhe.set(detalhe);
      this.aviso.set(detalhe.mensagem);
      this.modal.set(null);
      this.carregar();
    } catch (erro) {
      this.erroModal.set(mensagemDaApi(erro, 'Não foi possível registrar o acerto.'));
    }
  }

  async remover(): Promise<void> {
    const id = this.escolhido();
    if (!id) {
      return;
    }
    if (await this.executar(firstValueFrom(this.api.remover(id)))) {
      this.modal.set(null);
      this.escolhido.set(null);
      this.detalhe.set(null);
    }
  }

  protected mudarCategoria(id: string, categoria: string): void {
    this.categoriaEscolhida.update((atual) => ({ ...atual, [id]: categoria }));
  }

  async reconhecer(pedido: PedidoRecebido): Promise<void> {
    const categoria = this.categoriaEscolhida()[pedido.id];
    if (!categoria) {
      this.erro.set('Escolha a categoria da sua parte.');
      return;
    }
    await this.executar(firstValueFrom(this.api.reconhecer(pedido.id, categoria)));
  }

  async naoReconhecer(pedido: PedidoRecebido): Promise<void> {
    await this.executar(firstValueFrom(this.api.naoReconhecer(pedido.id)));
  }

  async lembrar(pedido: PedidoEnviado): Promise<void> {
    await this.executar(firstValueFrom(this.api.lembrar(pedido.id)));
  }
}
