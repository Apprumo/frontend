import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ambiente } from '../../nucleo/ambiente';
import { ServicoTema } from '../../nucleo/servico-tema';
import { PaginaAparencia } from './pagina-aparencia';

describe('PaginaAparencia', () => {
  const raiz = document.documentElement;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PaginaAparencia],
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
    raiz.className = '';
    raiz.removeAttribute('style');
    raiz.removeAttribute('data-paleta');
  });

  function botao(fixture: { nativeElement: HTMLElement }, texto: string): HTMLButtonElement {
    const encontrado = [...fixture.nativeElement.querySelectorAll('button')].find((el) =>
      el.textContent?.includes(texto),
    );
    if (!encontrado) {
      throw new Error(`Botão "${texto}" não encontrado`);
    }
    return encontrado;
  }

  it('mostra os modos e as paletas de cada tema', async () => {
    const fixture = TestBed.createComponent(PaginaAparencia);
    await fixture.whenStable();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Aparência');
    expect(texto).toContain('Seguir o sistema');
    expect(texto).toContain('Ardósia (da marca)');
    expect(texto).toContain('Personalizada');
    expect(fixture.nativeElement.querySelectorAll('[data-paleta]').length).toBe(6);
  });

  it('aplica a paleta na hora, sem salvar, e salva só ao clicar em Salvar', async () => {
    const fixture = TestBed.createComponent(PaginaAparencia);
    const http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();

    botao(fixture, 'Verde').click();
    await fixture.whenStable();
    expect(raiz.getAttribute('data-paleta')).toBe('verde');
    expect(fixture.nativeElement.textContent).toContain('ainda não foi salva');
    http.expectNone(`${ambiente.apiUrl}/auth/usuario/aparencia/`);

    botao(fixture, 'Salvar aparência').click();
    const pedido = http.expectOne(`${ambiente.apiUrl}/auth/usuario/aparencia/`);
    expect(pedido.request.method).toBe('PATCH');
    expect(pedido.request.body.paleta).toBe('verde');
    expect(pedido.request.body.usuario_id).toBeUndefined();
    pedido.flush({ mensagem: 'Aparência salva.', modo: 'sistema', paleta: 'verde', cor_primaria: null, cores_graficos: [], atualizado_em: null });
    await fixture.whenStable();
    expect(TestBed.inject(ServicoTema).salva().paleta).toBe('verde');
    expect(fixture.nativeElement.textContent).not.toContain('ainda não foi salva');
    http.verify();
  });

  it('pergunta antes de sair com mudança não salva e volta à salva ao sair sem salvar', async () => {
    const fixture = TestBed.createComponent(PaginaAparencia);
    await fixture.whenStable();
    botao(fixture, 'Roxo').click();
    await fixture.whenStable();

    const resposta = fixture.componentInstance.podeSair();
    expect(resposta).toBeInstanceOf(Promise);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('A nova aparência ainda não foi salva');

    botao(fixture, 'Sair sem salvar').click();
    expect(await resposta).toBe(true);
    TestBed.tick();
    expect(raiz.getAttribute('data-paleta')).toBe('azul');
  });

  it('não salva personalizada com pouco contraste', async () => {
    const fixture = TestBed.createComponent(PaginaAparencia);
    const http = TestBed.inject(HttpTestingController);
    TestBed.inject(ServicoTema).previsualizar({
      modo: 'claro',
      paleta: 'personalizada',
      cor_primaria: '#9DBBF0',
      cores_graficos: [],
    });
    await fixture.whenStable();
    expect(await fixture.componentInstance.salvar()).toBe(false);
    http.expectNone(`${ambiente.apiUrl}/auth/usuario/aparencia/`);
  });
});
