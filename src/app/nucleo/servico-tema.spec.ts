import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  APARENCIA_PADRAO,
  CHAVE_APARENCIA,
  contrasteComBranco,
  gerarCoresGraficos,
  ServicoTema,
} from './servico-tema';

describe('ServicoTema', () => {
  const raiz = document.documentElement;

  beforeEach(() => {
    localStorage.clear();
    raiz.className = '';
    raiz.removeAttribute('style');
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  afterEach(() => {
    localStorage.clear();
    raiz.className = '';
    raiz.removeAttribute('style');
    raiz.removeAttribute('data-paleta');
  });

  it('aplica o modo escuro e a paleta salvos', () => {
    const tema = TestBed.inject(ServicoTema);
    tema.definirSalva({ modo: 'escuro', paleta: 'verde', cor_primaria: null, cores_graficos: [] });
    TestBed.tick();
    expect(raiz.classList.contains('dark')).toBe(true);
    expect(raiz.getAttribute('data-paleta')).toBe('verde');
    expect(JSON.parse(localStorage.getItem(CHAVE_APARENCIA) ?? '{}').paleta).toBe('verde');
  });

  it('mostra a prévia na hora e volta à salva ao descartar', () => {
    const tema = TestBed.inject(ServicoTema);
    tema.definirSalva({ ...APARENCIA_PADRAO, modo: 'claro' });
    tema.previsualizar({ modo: 'claro', paleta: 'roxo', cor_primaria: null, cores_graficos: [] });
    TestBed.tick();
    expect(raiz.getAttribute('data-paleta')).toBe('roxo');
    expect(tema.emEdicao()).toBe(true);

    tema.descartar();
    TestBed.tick();
    expect(raiz.getAttribute('data-paleta')).toBe('azul');
    expect(tema.emEdicao()).toBe(false);
  });

  it('a personalizada só sobrescreve as variáveis da paleta', () => {
    const tema = TestBed.inject(ServicoTema);
    tema.previsualizar({
      modo: 'claro',
      paleta: 'personalizada',
      cor_primaria: '#1A4596',
      cores_graficos: [],
    });
    TestBed.tick();
    expect(raiz.style.getPropertyValue('--apprumo-paleta-primaria')).toBe('#1A4596');
    expect(raiz.style.getPropertyValue('--apprumo-grafico-7')).not.toBe('');

    tema.descartar();
    TestBed.tick();
    expect(raiz.style.getPropertyValue('--apprumo-paleta-primaria')).toBe('');
  });

  it('preferência inválida cai no padrão sem erro', () => {
    const tema = TestBed.inject(ServicoTema);
    tema.definirSalva({ modo: 'neon', paleta: 'arco-iris' });
    expect(tema.salva()).toEqual(APARENCIA_PADRAO);
  });

  it('gera 7 cores e mede o contraste com o branco', () => {
    expect(gerarCoresGraficos('#1A4596').length).toBe(7);
    expect(contrasteComBranco('#2358C4')).toBeGreaterThan(4.5);
    expect(contrasteComBranco('#9DBBF0')).toBeLessThan(4.5);
  });
});
