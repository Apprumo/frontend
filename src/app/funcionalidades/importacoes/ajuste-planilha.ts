import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';

import { BlocoPlanilha, DataBloco, MapeamentoPlanilha, PreviaPlanilha, TipoBloco } from './importacoes.service';

const LETRAS = 'ABCDEFGHIJKLMNO'.split('');

export const OPCOES_TIPO: { id: TipoBloco; rotulo: string }[] = [
  { id: 'saida', rotulo: 'Tudo é despesa' },
  { id: 'entrada', rotulo: 'Tudo é renda' },
  { id: 'sinal', rotulo: 'Pelo sinal: negativo é despesa, positivo é renda' },
  { id: 'coluna', rotulo: 'Uma coluna diz se é entrada ou saída' },
  { id: 'colunas_separadas', rotulo: 'Colunas separadas de entrada e de saída' },
];

export const OPCOES_DATA: { id: DataBloco; rotulo: string }[] = [
  { id: 'coluna', rotulo: 'Uma coluna com a data' },
  { id: 'aba', rotulo: 'O mês no nome da aba (entra no dia 1)' },
  { id: 'fixa', rotulo: 'Um mês só, que eu escolho (entra no dia 1)' },
];

type CampoColuna =
  | 'coluna_descricao'
  | 'coluna_valor'
  | 'coluna_entrada'
  | 'coluna_saida'
  | 'coluna_tipo'
  | 'coluna_data'
  | 'coluna_categoria'
  | 'coluna_forma'
  | 'coluna_parcela';

/** Bloco novo: o do lado do primeiro (ex.: "Ganhos" ao lado de "Despesa"). */
function blocoAoLado(base: BlocoPlanilha | undefined): BlocoPlanilha {
  const proxima = (letra: string | null, passo: number) =>
    letra ? (LETRAS[LETRAS.indexOf(letra) + passo] ?? letra) : null;
  return {
    linha_cabecalho: base?.linha_cabecalho ?? 1,
    coluna_descricao: proxima(base?.coluna_descricao ?? 'A', 4) ?? 'E',
    tipo: base?.tipo === 'saida' ? 'entrada' : 'saida',
    coluna_valor: proxima(base?.coluna_valor ?? 'B', 4),
    coluna_entrada: null,
    coluna_saida: null,
    coluna_tipo: null,
    data: base?.data ?? 'aba',
    coluna_data: base?.coluna_data ?? null,
    mes_fixo: base?.mes_fixo ?? null,
    coluna_categoria: null,
    coluna_forma: null,
    coluna_parcela: null,
    parar_em: base?.parar_em ?? 'total',
    marcar: true,
    so_abas_parecidas: true,
  };
}

/**
 * Ajuste de como ler a planilha: a pessoa vê o começo das abas e diz a linha do
 * cabeçalho, as colunas e de onde vêm a data e o tipo. Quem lê e conta é a API.
 */
@Component({
  selector: 'app-ajuste-planilha',
  imports: [HlmButtonImports, HlmInputImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ajuste-planilha.html',
})
export class AjustePlanilha {
  readonly previa = input.required<PreviaPlanilha>();
  readonly mapeamento = model.required<MapeamentoPlanilha>();
  readonly ocupado = input(false);
  readonly verResultado = output<void>();

  protected readonly letras = LETRAS;
  protected readonly opcoesTipo = OPCOES_TIPO;
  protected readonly opcoesData = OPCOES_DATA;

  protected readonly abaExemplo = computed(() => {
    const abas = this.previa().abas;
    return abas.find((a) => a.nome === this.mapeamento().aba_exemplo) ?? abas[0];
  });
  protected readonly linhasCabecalho = computed(
    () => new Set(this.mapeamento().blocos.map((b) => b.linha_cabecalho)),
  );
  protected readonly usaMesDaAba = computed(() => this.mapeamento().blocos.some((b) => b.data === 'aba'));

  /** "B · Valor": letra e o texto do cabeçalho naquela coluna. */
  protected opcoesColunas(bloco: BlocoPlanilha): { letra: string; rotulo: string }[] {
    const linha = this.abaExemplo()?.linhas[bloco.linha_cabecalho - 1] ?? [];
    return LETRAS.map((letra, i) => ({
      letra,
      rotulo: linha[i] ? `${letra} · ${linha[i]}` : letra,
    }));
  }

  /** Coluna escolhida num campo de coluna (o template percorre os campos pelo nome). */
  protected valorColuna(bloco: BlocoPlanilha, campo: string): string | null {
    return bloco[campo as CampoColuna];
  }

  protected escolherAba(nome: string): void {
    this.mapeamento.update((m) => ({ ...m, aba_exemplo: nome }));
  }

  protected alternarAba(nome: string, ler: boolean): void {
    this.mapeamento.update((m) => ({
      ...m,
      ignorar_abas: ler ? m.ignorar_abas.filter((n) => n !== nome) : [...m.ignorar_abas, nome],
    }));
  }

  protected mudarAno(texto: string): void {
    const ano = Number(texto);
    this.mapeamento.update((m) => ({ ...m, ano: Number.isInteger(ano) && ano >= 2000 ? ano : null }));
  }

  protected mudar<K extends keyof BlocoPlanilha>(indice: number, campo: K, valor: BlocoPlanilha[K]): void {
    this.mapeamento.update((m) => ({
      ...m,
      blocos: m.blocos.map((b, i) => (i === indice ? { ...b, [campo]: valor } : b)),
    }));
  }

  protected mudarColuna(indice: number, campo: CampoColuna, letra: string): void {
    this.mudar(indice, campo, letra || (campo === 'coluna_descricao' ? 'A' : null));
  }

  protected mudarLinha(indice: number, texto: string): void {
    const numero = Math.max(0, Math.trunc(Number(texto) || 0));
    this.mudar(indice, 'linha_cabecalho', numero);
  }

  protected adicionarBloco(): void {
    this.mapeamento.update((m) => ({ ...m, blocos: [...m.blocos, blocoAoLado(m.blocos[0])] }));
  }

  protected removerBloco(indice: number): void {
    this.mapeamento.update((m) => ({ ...m, blocos: m.blocos.filter((_, i) => i !== indice) }));
  }
}
