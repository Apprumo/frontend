import { computed, DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';

/** Espelha `GET /auth/usuario/aparencia/` (docs/api.md). */
export type ModoTema = 'claro' | 'escuro' | 'sistema';
export type PaletaPronta = 'azul' | 'ardosia' | 'verde' | 'roxo' | 'laranja' | 'grafite';
export type Paleta = PaletaPronta | 'personalizada';
export type Aparencia = {
  modo: ModoTema;
  paleta: Paleta;
  cor_primaria: string | null;
  cores_graficos: string[];
};

export const APARENCIA_PADRAO: Aparencia = {
  modo: 'sistema',
  paleta: 'azul',
  cor_primaria: null,
  cores_graficos: [],
};

/** Cores de cada paleta pronta: só em `src/estilos/tokens.css` (`[data-paleta]`). */
export const PALETAS_PRONTAS: { id: PaletaPronta; nome: string }[] = [
  { id: 'azul', nome: 'Azul' },
  { id: 'ardosia', nome: 'Ardósia (da marca)' },
  { id: 'verde', nome: 'Verde' },
  { id: 'roxo', nome: 'Roxo' },
  { id: 'laranja', nome: 'Laranja' },
  { id: 'grafite', nome: 'Grafite' },
];

export const CHAVE_APARENCIA = 'apprumo.aparencia';
export const QUANTIDADE_CORES_GRAFICOS = 7;
export const CONTRASTE_MINIMO = 4.5;

const MODOS: ModoTema[] = ['claro', 'escuro', 'sistema'];
const PALETAS: Paleta[] = [...PALETAS_PRONTAS.map((p) => p.id), 'personalizada'];
const HEX = /^#[0-9a-fA-F]{6}$/;
const VARIAVEIS_PERSONALIZADAS = [
  '--apprumo-paleta-primaria',
  ...Array.from({ length: QUANTIDADE_CORES_GRAFICOS }, (_, i) => `--apprumo-grafico-${i + 1}`),
];

export function ehCorHex(valor: unknown): valor is string {
  return typeof valor === 'string' && HEX.test(valor);
}

/**
 * Aparência vinda da API ou do cache do aparelho. Inválida → `null`, e quem chama usa o
 * padrão sem mostrar erro (regras_negocio §14.4).
 */
export function aparenciaValida(valor: unknown): Aparencia | null {
  if (!valor || typeof valor !== 'object') {
    return null;
  }
  const dados = valor as Record<string, unknown>;
  const modo = dados['modo'];
  const paleta = dados['paleta'];
  if (!MODOS.includes(modo as ModoTema) || !PALETAS.includes(paleta as Paleta)) {
    return null;
  }
  if (paleta !== 'personalizada') {
    return { modo: modo as ModoTema, paleta: paleta as Paleta, cor_primaria: null, cores_graficos: [] };
  }
  const cor = dados['cor_primaria'];
  const cores = Array.isArray(dados['cores_graficos']) ? dados['cores_graficos'] : [];
  if (!ehCorHex(cor)) {
    return null;
  }
  const graficosValidos = cores.length === QUANTIDADE_CORES_GRAFICOS && cores.every(ehCorHex);
  return {
    modo: modo as ModoTema,
    paleta: 'personalizada',
    cor_primaria: cor.toUpperCase(),
    cores_graficos: graficosValidos ? cores.map((c: string) => c.toUpperCase()) : [],
  };
}

export function aparenciasIguais(a: Aparencia, b: Aparencia): boolean {
  return (
    a.modo === b.modo &&
    a.paleta === b.paleta &&
    (a.cor_primaria ?? '') === (b.cor_primaria ?? '') &&
    a.cores_graficos.join() === b.cores_graficos.join()
  );
}

// ——— Cor: apresentação da prévia (a validação de verdade é do backend). ———

function canais(cor: string): [number, number, number] {
  const n = parseInt(cor.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function paraHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function luminancia(cor: string): number {
  const [r, g, b] = canais(cor).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste WCAG 2.2 da cor com o branco (texto dos botões). */
export function contrasteComBranco(cor: string): number {
  return 1.05 / (luminancia(cor) + 0.05);
}

function hsl(cor: string): [number, number, number] {
  const [r, g, b] = canais(cor).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) {
    return [0, 0, l];
  }
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h /= 6;
  return [h * 360, s, l];
}

function deHsl(h: number, s: number, l: number): string {
  const matiz = (((h % 360) + 360) % 360) / 360;
  if (s === 0) {
    return paraHex(l * 255, l * 255, l * 255);
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const canal = (t: number) => {
    const x = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return paraHex(canal(matiz + 1 / 3) * 255, canal(matiz) * 255, canal(matiz - 1 / 3) * 255);
}

/** "Gerar a partir da cor principal": 4 tons da primária + 3 cores de apoio. */
export function gerarCoresGraficos(primaria: string): string[] {
  const [h, s, l] = hsl(primaria);
  const limitar = (v: number) => Math.min(0.92, Math.max(0.08, v));
  return [
    deHsl(h, s, limitar(l - 0.12)),
    primaria.toUpperCase(),
    deHsl(h, s, limitar(l + 0.18)),
    deHsl(h, s * 0.8, limitar(l + 0.34)),
    deHsl(h + 150, Math.max(s * 0.7, 0.45), 0.4),
    deHsl(h + 45, Math.max(s * 0.8, 0.6), 0.5),
    deHsl(h, 0.1, 0.6),
  ];
}

/**
 * Aplica a aparência no app inteiro (J22).
 *
 * `salva` é a da conta (backend, com cache local só para abrir mais rápido). `rascunho` é a
 * prévia da tela de aparência: vale na hora em todas as telas, mas só vira `salva` quando o
 * backend confirma o PATCH.
 */
@Injectable({ providedIn: 'root' })
export class ServicoTema {
  private readonly documento = inject(DOCUMENT);
  private readonly midiaEscuro =
    this.documento.defaultView?.matchMedia?.('(prefers-color-scheme: dark)') ?? null;
  private readonly sistemaEscuro = signal(this.midiaEscuro?.matches ?? false);

  readonly salva = signal<Aparencia>(this.lerCache());
  readonly rascunho = signal<Aparencia | null>(null);
  readonly atual = computed(() => this.rascunho() ?? this.salva());
  readonly emEdicao = computed(() => {
    const rascunho = this.rascunho();
    return rascunho !== null && !aparenciasIguais(rascunho, this.salva());
  });
  readonly escuro = computed(() => {
    const modo = this.atual().modo;
    return modo === 'escuro' || (modo === 'sistema' && this.sistemaEscuro());
  });

  constructor() {
    this.midiaEscuro?.addEventListener?.('change', (evento) => this.sistemaEscuro.set(evento.matches));
    effect(() => this.aplicar(this.atual(), this.escuro()));
  }

  /** Aparência da conta (resposta da API). Inválida → padrão. */
  definirSalva(valor: unknown): void {
    const aparencia = aparenciaValida(valor) ?? APARENCIA_PADRAO;
    this.salva.set(aparencia);
    this.gravarCache(aparencia);
  }

  previsualizar(aparencia: Aparencia): void {
    this.rascunho.set(aparencia);
  }

  descartar(): void {
    this.rascunho.set(null);
  }

  confirmarSalvo(valor: unknown): void {
    this.definirSalva(valor);
    this.rascunho.set(null);
  }

  /** Ao sair da conta: o próximo a entrar neste aparelho não herda a aparência. */
  esquecer(): void {
    this.rascunho.set(null);
    this.salva.set(APARENCIA_PADRAO);
    try {
      localStorage.removeItem(CHAVE_APARENCIA);
    } catch {
      // sem armazenamento: nada a limpar
    }
  }

  /** Primária em uso agora (lida do CSS, para não repetir as cores da paleta aqui). */
  primariaAtual(): string | null {
    const valor = this.documento.defaultView
      ?.getComputedStyle(this.documento.documentElement)
      .getPropertyValue('--apprumo-paleta-primaria')
      .trim();
    return ehCorHex(valor) ? valor.toUpperCase() : null;
  }

  private aplicar(aparencia: Aparencia, escuro: boolean): void {
    const raiz = this.documento.documentElement;
    raiz.classList.toggle('dark', escuro);
    raiz.setAttribute('data-paleta', aparencia.paleta);
    const personalizada = aparencia.paleta === 'personalizada' && ehCorHex(aparencia.cor_primaria);
    if (!personalizada) {
      VARIAVEIS_PERSONALIZADAS.forEach((nome) => raiz.style.removeProperty(nome));
      return;
    }
    const primaria = aparencia.cor_primaria as string;
    const graficos =
      aparencia.cores_graficos.length === QUANTIDADE_CORES_GRAFICOS
        ? aparencia.cores_graficos
        : gerarCoresGraficos(primaria);
    raiz.style.setProperty(VARIAVEIS_PERSONALIZADAS[0], primaria);
    graficos.forEach((cor, i) => raiz.style.setProperty(VARIAVEIS_PERSONALIZADAS[i + 1], cor));
  }

  private lerCache(): Aparencia {
    try {
      return aparenciaValida(JSON.parse(localStorage.getItem(CHAVE_APARENCIA) ?? 'null')) ?? APARENCIA_PADRAO;
    } catch {
      return APARENCIA_PADRAO;
    }
  }

  private gravarCache(aparencia: Aparencia): void {
    try {
      localStorage.setItem(CHAVE_APARENCIA, JSON.stringify(aparencia));
    } catch {
      // sem armazenamento: a aparência continua vindo da API a cada entrada
    }
  }
}
