import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { tap } from 'rxjs';

import { ambiente } from '../../nucleo/ambiente';
import { Aparencia } from '../../nucleo/servico-tema';

export type RespostaAparencia = Aparencia & {
  mensagem: string;
  atualizado_em: string | null;
};

export type TamanhoQuadro = 2 | 3 | 4 | 6;

export type QuadroPainel = {
  id: 'resumo' | 'categorias' | 'seis_meses' | 'proximas' | 'objetivos' | 'carteira' | 'faturas' | 'amigos';
  visivel: boolean;
  tamanho: TamanhoQuadro;
  tipo: string;
  modelo: string;
  mostrar_valores: boolean;
};

export type QuadrinhoResumo = {
  id:
    | 'rendas'
    | 'despesas'
    | 'pagas'
    | 'a_pagar'
    | 'guardado'
    | 'saldo_previsto'
    | 'amigos'
    | 'faturas'
    | 'investido';
  visivel: boolean;
  destaque: boolean;
  largo: boolean;
};

export type TipoGraficoCarteira = 'pizza' | 'rosca' | 'meia_lua' | 'barras' | 'tabela';
export type CoresGrafico = 'tema' | 'vibrante' | 'suave' | 'personalizadas';

export type GraficoCarteira = {
  tipo: TipoGraficoCarteira;
  agrupar: 'tipo' | 'ativo' | 'instituicao';
  cores: CoresGrafico;
  cores_personalizadas: string[];
  mostrar_valores: boolean;
  mostrar_percentuais: boolean;
};

export type PreferenciaPainel = {
  quadros: QuadroPainel[];
  resumo: QuadrinhoResumo[];
  grafico_carteira: GraficoCarteira;
};

export type RespostaPainel = PreferenciaPainel & { mensagem: string; atualizado_em: string | null };

/** Preferências da conta (J21, J22): valem em qualquer aparelho em que o usuário entrar. */
@Injectable({ providedIn: 'root' })
export class ServicoPreferencias {
  private readonly http = inject(HttpClient);

  // Preferência do painel muda pouco: guarda a última para o Início aparecer
  // na hora ao voltar pra tela, e atualiza por trás com a resposta da API.
  private ultimaPainel: RespostaPainel | null = null;

  obterAparencia() {
    return this.http.get<RespostaAparencia>(`${ambiente.apiUrl}/auth/usuario/aparencia/`);
  }

  salvarAparencia(aparencia: Aparencia) {
    return this.http.patch<RespostaAparencia>(
      `${ambiente.apiUrl}/auth/usuario/aparencia/`,
      aparencia,
    );
  }

  ultimoPainelCache(): RespostaPainel | null {
    return this.ultimaPainel;
  }

  /** Limpa o que ficou em cache (ex.: saiu da conta — não pode vazar pra outra). */
  invalidar(): void {
    this.ultimaPainel = null;
  }

  obterPainel() {
    return this.http
      .get<RespostaPainel>(`${ambiente.apiUrl}/auth/usuario/painel/`)
      .pipe(tap((resposta) => (this.ultimaPainel = resposta)));
  }

  /** Manda só o que mudou; a API valida contra a lista fechada (§14.5, §14.6). */
  salvarPainel(parcial: Partial<PreferenciaPainel>) {
    return this.http
      .patch<RespostaPainel>(`${ambiente.apiUrl}/auth/usuario/painel/`, parcial)
      .pipe(tap((resposta) => (this.ultimaPainel = resposta)));
  }
}
