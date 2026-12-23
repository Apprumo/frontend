import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, pattern, required } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { mesValido } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { PADRAO_VALOR, valorParaApi, valorParaCampo } from '../financeiro/rotulos';
import { PedidoObjetivo, ServicoObjetivo } from './objetivos.service';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

const MES = /^\d{4}-(0[1-9]|1[0-2])$/;

/** J15 — Novo objetivo e edição. A média por mês é calculada pela API (`/objetivos/media/`). */
@Component({
  selector: 'app-pagina-objetivo-formulario',
  imports: [AlertaErro, FormRoot, FormField, HlmButtonImports, HlmFieldImports, HlmInputImports, PipeDinheiro, IndicadorCarregamento],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-objetivo-formulario.html',
})
export class PaginaObjetivoFormulario {
  private readonly api = inject(ServicoObjetivo);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly id = this.rota.snapshot.paramMap.get('id');
  protected readonly carregando = signal(this.id !== null);
  protected readonly erroEnvio = signal<string | null>(null);
  protected readonly media = signal<{ valor: string | null; meses: number | null } | null>(null);

  readonly modelo = signal({
    nome: '',
    valor_alvo: '',
    data_alvo: '',
    descricao: '',
    status: 'ativo' as 'ativo' | 'pausado',
    ja_guardado: '',
  });

  readonly form = form(
    this.modelo,
    (caminho) => {
      required(caminho.nome, { message: 'Informe o nome do objetivo.' });
      maxLength(caminho.nome, 80, { message: 'Use até 80 caracteres.' });
      required(caminho.valor_alvo, { message: 'Informe quanto quer juntar.' });
      pattern(caminho.valor_alvo, PADRAO_VALOR, { message: 'Use só números, ex.: 8000,00.' });
      required(caminho.data_alvo, { message: 'Informe o mês alvo.' });
      pattern(caminho.data_alvo, MES, { message: 'Escolha um mês.' });
      pattern(caminho.ja_guardado, PADRAO_VALOR, { message: 'Use só números, ex.: 4000,00.' });
      maxLength(caminho.descricao, 255, { message: 'Use até 255 caracteres.' });
    },
    {
      submission: {
        action: async () => {
          this.erroEnvio.set(null);
          if (this.form().invalid()) {
            return;
          }
          const dados = this.modelo();
          const pedido: PedidoObjetivo = {
            nome: dados.nome.trim(),
            valor_alvo: valorParaApi(dados.valor_alvo),
            data_alvo: dados.data_alvo,
            descricao: dados.descricao.trim(),
          };
          if (this.id) {
            pedido.status = dados.status;
          } else {
            pedido.tipo = 'objetivo';
            if (dados.ja_guardado.trim()) {
              pedido.ja_guardado = valorParaApi(dados.ja_guardado);
            }
          }
          try {
            const salvo = await firstValueFrom(
              this.id ? this.api.editar(this.id, pedido) : this.api.criar(pedido),
            );
            await this.router.navigate(['/objetivos', salvo.id]);
          } catch (erro) {
            this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível salvar o objetivo.'));
          }
        },
      },
    },
  );

  constructor() {
    if (this.id) {
      this.api.obter(this.id).subscribe({
        next: (objetivo) => {
          if (objetivo.tipo === 'reserva_emergencia') {
            void this.router.navigate(['/objetivos/reserva']);
            return;
          }
          this.modelo.set({
            nome: objetivo.nome,
            valor_alvo: valorParaCampo(objetivo.valor_alvo),
            data_alvo: objetivo.data_alvo ?? '',
            descricao: objetivo.descricao,
            status: objetivo.status === 'pausado' ? 'pausado' : 'ativo',
            ja_guardado: '',
          });
          this.carregando.set(false);
        },
        error: (erro) => {
          this.carregando.set(false);
          this.erroEnvio.set(mensagemDaApi(erro, 'Objetivo não encontrado.'));
        },
      });
    }

    // Prévia da média: só pede à API quando valor e mês estão completos.
    effect((limpar) => {
      const { valor_alvo, data_alvo } = this.modelo();
      const texto = valor_alvo.trim();
      if (!PADRAO_VALOR.test(texto) || !mesValido(data_alvo)) {
        this.media.set(null);
        return;
      }
      const inscricao = this.api.previaMedia(valorParaApi(texto), data_alvo).subscribe({
        next: (r) => this.media.set({ valor: r.media_mensal, meses: r.meses_restantes }),
        error: () => this.media.set(null),
      });
      limpar(() => inscricao.unsubscribe());
    });
  }

  protected mudarStatus(status: 'ativo' | 'pausado'): void {
    this.modelo.update((atual) => ({ ...atual, status }));
  }

  protected voltar() {
    return this.router.navigate(this.id ? ['/objetivos', this.id] : ['/objetivos']);
  }
}
