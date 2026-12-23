import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCreditCard, lucidePlus } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { mesCurto } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { Cartao, ServicoCartao } from './cartoes.service';
import { CLASSE_SITUACAO_FATURA, ROTULO_SITUACAO_FATURA } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

/** J11 — Cartões. Cada cartão é um bloco clicável inteiro que abre a fatura (J25). */
@Component({
  selector: 'app-pagina-cartoes',
  imports: [AlertaErro, RouterLink, NgIcon, HlmButtonImports, PipeDinheiro, IndicadorCarregamento],
  providers: [provideIcons({ lucidePlus, lucideCreditCard })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-cartoes.html',
})
export class PaginaCartoes {
  private readonly api = inject(ServicoCartao);

  protected readonly mesCurto = mesCurto;
  protected readonly rotuloSituacao = ROTULO_SITUACAO_FATURA;
  protected readonly classeSituacao = CLASSE_SITUACAO_FATURA;
  protected readonly cartoes = signal<Cartao[] | null>(null);
  protected readonly erro = signal<string | null>(null);

  constructor() {
    this.api.listar().subscribe({
      next: (lista) => this.cartoes.set(lista),
      error: (erro) => {
        this.cartoes.set([]);
        this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar os cartões.'));
      },
    });
  }
}
