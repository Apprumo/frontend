import {
  PreferenciaPainel,
  QuadrinhoResumo,
  QuadroPainel,
  TamanhoQuadro,
} from '../autenticacao/preferencias.service';

/** Lista fechada do painel (§14.5), igual à da API (`apps/autenticacao/helpers/painel.py`). */
type Opcao = { id: string; rotulo: string };
type TiposDoQuadro = { id: string; rotulo: string; modelos: Opcao[] }[];

export const NOME_QUADRO: Record<QuadroPainel['id'], string> = {
  resumo: 'Resumo do mês',
  categorias: 'Gastos por categoria',
  seis_meses: 'Rendas e despesas · 6 meses',
  proximas: 'Próximas a pagar',
  objetivos: 'Objetivos',
  carteira: 'Carteira',
  faturas: 'Faturas dos cartões',
  amigos: 'Acertos com amigos',
};

const PIZZA: Opcao[] = [
  { id: 'pizza', rotulo: 'Pizza' },
  { id: 'rosca', rotulo: 'Rosca' },
  { id: 'meia_lua', rotulo: 'Meia-lua' },
];

export const TIPOS_DO_QUADRO: Record<QuadroPainel['id'], TiposDoQuadro> = {
  resumo: [{ id: 'resumo', rotulo: 'Quadrinhos', modelos: [{ id: 'quadrinhos', rotulo: 'Quadrinhos' }] }],
  categorias: [
    {
      id: 'barras',
      rotulo: 'Barras',
      modelos: [
        { id: 'horizontais', rotulo: 'Horizontais' },
        { id: 'nome_na_barra', rotulo: 'Nome na barra' },
        { id: 'colunas', rotulo: 'Colunas' },
      ],
    },
    { id: 'pizza', rotulo: 'Pizza', modelos: PIZZA },
    {
      id: 'tabela',
      rotulo: 'Tabela',
      modelos: [
        { id: 'simples', rotulo: 'Simples' },
        { id: 'com_barras', rotulo: 'Com barras' },
      ],
    },
  ],
  seis_meses: [
    {
      id: 'barras',
      rotulo: 'Barras',
      modelos: [
        { id: 'lado_a_lado', rotulo: 'Lado a lado' },
        { id: 'so_sobra', rotulo: 'Só a sobra' },
      ],
    },
    {
      id: 'linhas',
      rotulo: 'Linhas',
      modelos: [
        { id: 'retas', rotulo: 'Retas' },
        { id: 'com_area', rotulo: 'Com área' },
        { id: 'com_pontos', rotulo: 'Com pontos' },
      ],
    },
  ],
  proximas: [
    {
      id: 'lista',
      rotulo: 'Lista',
      modelos: [
        { id: 'cartoes', rotulo: 'Cartões' },
        { id: 'linha_do_tempo', rotulo: 'Linha do tempo' },
      ],
    },
  ],
  objetivos: [
    {
      id: 'progresso',
      rotulo: 'Progresso',
      modelos: [
        { id: 'barras', rotulo: 'Barras' },
        { id: 'aneis', rotulo: 'Anéis' },
      ],
    },
  ],
  carteira: [
    {
      id: 'numero',
      rotulo: 'Número',
      modelos: [
        { id: 'so_total', rotulo: 'Só o total' },
        { id: 'com_distribuicao', rotulo: 'Com distribuição' },
      ],
    },
    { id: 'pizza', rotulo: 'Pizza', modelos: PIZZA },
    {
      id: 'barras',
      rotulo: 'Barras',
      modelos: [
        { id: 'horizontais', rotulo: 'Horizontais' },
        { id: 'nome_na_barra', rotulo: 'Nome na barra' },
      ],
    },
  ],
  faturas: [{ id: 'lista', rotulo: 'Lista', modelos: [{ id: 'lista', rotulo: 'Lista' }] }],
  amigos: [{ id: 'lista', rotulo: 'Lista', modelos: [{ id: 'lista', rotulo: 'Lista' }] }],
};

export const TAMANHOS: { id: TamanhoQuadro; rotulo: string }[] = [
  { id: 2, rotulo: '1/3' },
  { id: 3, rotulo: '1/2' },
  { id: 4, rotulo: '2/3' },
  { id: 6, rotulo: 'Linha inteira' },
];

/** Classes fixas (o Tailwind só gera as que aparecem escritas). */
export const CLASSE_TAMANHO: Record<TamanhoQuadro, string> = {
  2: 'md:col-span-2',
  3: 'md:col-span-3',
  4: 'md:col-span-4',
  6: 'md:col-span-6',
};

export const NOME_QUADRINHO: Record<QuadrinhoResumo['id'], string> = {
  rendas: 'Rendas',
  despesas: 'Despesas',
  pagas: 'Já pagas',
  a_pagar: 'A pagar',
  guardado: 'Guardado no mês',
  saldo_previsto: 'Saldo previsto',
  amigos: 'Amigos te devem',
  faturas: 'Faturas do mês',
  investido: 'Investido no mês',
};

/** Ícone de cada quadrinho do resumo — só decorativo (reaproveita ícones já usados no app). */
export const ICONE_QUADRINHO: Record<QuadrinhoResumo['id'], string> = {
  rendas: 'lucideBanknote',
  despesas: 'lucideWallet',
  pagas: 'lucideCircleCheck',
  a_pagar: 'lucideCalendar',
  guardado: 'lucidePiggyBank',
  saldo_previsto: 'lucideLandmark',
  amigos: 'lucideUsers',
  faturas: 'lucideCreditCard',
  investido: 'lucideChartLine',
};

function quadro(
  id: QuadroPainel['id'],
  visivel: boolean,
  tamanho: TamanhoQuadro,
  tipo: string,
  modelo: string,
): QuadroPainel {
  return { id, visivel, tamanho, tipo, modelo, mostrar_valores: true };
}

const ORDEM_QUADRINHOS: QuadrinhoResumo['id'][] = [
  'rendas',
  'despesas',
  'pagas',
  'a_pagar',
  'guardado',
  'saldo_previsto',
  'amigos',
  'faturas',
  'investido',
];

/** Padrão do §14.5 ("Restaurar padrão"), igual ao `PADRAO` da API. */
export function painelPadrao(): Pick<PreferenciaPainel, 'quadros' | 'resumo'> {
  return {
    quadros: [
      quadro('resumo', true, 6, 'resumo', 'quadrinhos'),
      quadro('categorias', true, 4, 'barras', 'horizontais'),
      quadro('proximas', true, 2, 'lista', 'cartoes'),
      quadro('objetivos', true, 3, 'progresso', 'barras'),
      quadro('carteira', true, 3, 'numero', 'com_distribuicao'),
      quadro('seis_meses', false, 6, 'barras', 'lado_a_lado'),
      quadro('faturas', false, 3, 'lista', 'lista'),
      quadro('amigos', false, 3, 'lista', 'lista'),
    ],
    resumo: ORDEM_QUADRINHOS.map((id, i) => ({
      id,
      visivel: i < 6,
      destaque: id === 'saldo_previsto',
      largo: false,
    })),
  };
}

/** Move o item `de` para a posição `para` (lista nova, sem mexer na original). */
export function mover<T>(lista: T[], de: number, para: number): T[] {
  if (para < 0 || para >= lista.length || de === para) {
    return lista;
  }
  const copia = [...lista];
  const [item] = copia.splice(de, 1);
  copia.splice(para, 0, item);
  return copia;
}
