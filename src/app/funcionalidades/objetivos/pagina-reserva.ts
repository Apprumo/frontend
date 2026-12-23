import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { mesValido } from '../../compartilhado/mes';
import { PipeDinheiro } from '../../compartilhado/pipe-dinheiro';
import { mensagemDaApi } from '../autenticacao/mensagem-api';
import { PADRAO_VALOR, valorParaApi, valorParaCampo } from '../financeiro/rotulos';
import { ModeloReserva, PedidoObjetivo, ServicoObjetivo } from './objetivos.service';
import { MODELOS_RESERVA } from './rotulos';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

/** J16 — Reserva de emergência: alvo a partir dos gastos fixos (calculado pela API). */
@Component({
  selector: 'app-pagina-reserva',
  imports: [AlertaErro, HlmButtonImports, HlmInputImports, PipeDinheiro, IndicadorCarregamento],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-reserva.html',
})
export class PaginaReserva {
  private readonly api = inject(ServicoObjetivo);
  private readonly router = inject(Router);

  protected readonly modelos = MODELOS_RESERVA;
  protected readonly carregando = signal(true);
  protected readonly idExistente = signal<string | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly previa = signal<{ gastos: string; alvo: string } | null>(null);

  readonly modelo = signal<ModeloReserva>('6');
  readonly meses = signal('');
  readonly valorFixo = signal('');
  readonly dataAlvo = signal('');
  readonly jaGuardado = signal('');

  constructor() {
    this.api.listar().subscribe({
      next: (resposta) => {
        const reserva = resposta.objetivos.find((o) => o.tipo === 'reserva_emergencia');
        if (reserva) {
          this.idExistente.set(reserva.id);
          this.modelo.set(reserva.modelo_reserva ?? '6');
          this.meses.set(reserva.meses_reserva ? String(reserva.meses_reserva) : '');
          this.valorFixo.set(
            reserva.valor_fixo_reserva ? valorParaCampo(reserva.valor_fixo_reserva) : '',
          );
          this.dataAlvo.set(reserva.data_alvo ?? '');
        }
        this.carregando.set(false);
      },
      error: (erro) => {
        this.carregando.set(false);
        this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar.'));
      },
    });

    // Prévia do alvo: a conta (gastos fixos × meses) é da API.
    effect((limpar) => {
      const modelo = this.modelo();
      const meses = this.mesesValidos();
      const fixo = this.valorFixoValido();
      if (modelo === 'personalizado' && !meses && !fixo) {
        this.previa.set(null);
        return;
      }
      const inscricao = this.api.alvoReserva(modelo, meses, fixo).subscribe({
        next: (r) => this.previa.set({ gastos: r.gastos_fixos_atuais, alvo: r.valor_alvo }),
        error: () => this.previa.set(null),
      });
      limpar(() => inscricao.unsubscribe());
    });
  }

  private mesesValidos(): number | null {
    const numero = Number(this.meses());
    return Number.isInteger(numero) && numero >= 1 && numero <= 36 ? numero : null;
  }

  private valorFixoValido(): string | null {
    const texto = this.valorFixo().trim();
    return texto && PADRAO_VALOR.test(texto) ? valorParaApi(texto) : null;
  }

  async salvar(): Promise<void> {
    this.erro.set(null);
    const modelo = this.modelo();
    const dataAlvo = this.dataAlvo().trim();
    if (dataAlvo && !mesValido(dataAlvo)) {
      this.erro.set('Escolha um mês válido ou deixe sem data.');
      return;
    }
    const pedido: PedidoObjetivo = {
      modelo_reserva: modelo,
      data_alvo: dataAlvo || null,
    };
    if (modelo === 'personalizado') {
      if (this.meses().trim() && !this.mesesValidos()) {
        this.erro.set('Use de 1 a 36 meses.');
        return;
      }
      if (this.valorFixo().trim() && !this.valorFixoValido()) {
        this.erro.set('Valor fixo inválido. Use só números, ex.: 10000,00.');
        return;
      }
      pedido.meses_reserva = this.mesesValidos();
      pedido.valor_fixo_reserva = this.valorFixoValido();
    }
    const id = this.idExistente();
    const jaGuardado = this.jaGuardado().trim();
    if (!id && jaGuardado) {
      if (!PADRAO_VALOR.test(jaGuardado)) {
        this.erro.set('Valor já guardado inválido. Use só números, ex.: 4000,00.');
        return;
      }
      pedido.ja_guardado = valorParaApi(jaGuardado);
    }
    try {
      const salvo = await firstValueFrom(
        id ? this.api.editar(id, pedido) : this.api.criar({ ...pedido, tipo: 'reserva_emergencia' }),
      );
      await this.router.navigate(['/objetivos', salvo.id]);
    } catch (erro) {
      this.erro.set(mensagemDaApi(erro, 'Não foi possível salvar a reserva.'));
    }
  }

  protected voltar() {
    const id = this.idExistente();
    return this.router.navigate(id ? ['/objetivos', id] : ['/objetivos']);
  }
}
