import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { ServicoAuth } from '../../nucleo/servico-auth';
import { LayoutApp } from './layout';

describe('LayoutApp', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [LayoutApp],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
    TestBed.inject(ServicoAuth).guardarSessao('acesso', 'refresh');
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-paleta');
  });

  async function criar() {
    const fixture = TestBed.createComponent(LayoutApp);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(`${ambiente.apiUrl}/auth/usuario/`).flush({
      id: '1',
      nome: 'Ana Souza',
      email: 'ana@example.com',
      criado_em: '2026-01-01T00:00:00Z',
    });
    http.expectOne(`${ambiente.apiUrl}/auth/usuario/aparencia/`).flush({
      mensagem: 'ok',
      modo: 'escuro',
      paleta: 'verde',
      cor_primaria: null,
      cores_graficos: [],
      atualizado_em: null,
    });
    await fixture.whenStable();
    fixture.detectChanges();
    return { fixture, http };
  }

  it('mostra todos os módulos no menu e as abas do celular', async () => {
    const { fixture, http } = await criar();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Início');
    expect(texto).toContain('Despesas');
    expect(texto).toContain('Rendas');
    expect(texto).toContain('Categorias');
    expect(texto).toContain('Objetivos');
    expect(texto).toContain('Investimentos');
    const amigos = [...fixture.nativeElement.querySelectorAll('a')].find(
      (el: HTMLAnchorElement) => el.getAttribute('href') === '/amigos',
    );
    expect(amigos).toBeTruthy();
    expect(texto).not.toContain('Em breve');
    const cartoes = [...fixture.nativeElement.querySelectorAll('a')].find((el: HTMLAnchorElement) =>
      el.getAttribute('href') === '/cartoes',
    );
    expect(cartoes).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[aria-label="Novo lançamento"]')).not.toBeNull();
    http.verify();
  });

  it('aplica a aparência da conta', async () => {
    const { http } = await criar();
    TestBed.tick();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.getAttribute('data-paleta')).toBe('verde');
    http.verify();
  });

  it('a foto abre o painel do perfil com as configurações, sem os módulos', async () => {
    const { fixture } = await criar();
    const foto: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-haspopup="dialog"]');
    expect(foto.textContent).toContain('AS');
    foto.click();
    fixture.detectChanges();
    const painel: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Perfil e configurações"][role="dialog"]');
    expect(painel.textContent).toContain('Dados da conta');
    expect(painel.textContent).toContain('Aparência');
    expect(painel.textContent).toContain('Sair');
    expect(painel.textContent).not.toContain('Despesas');
  });

  it('o + abre a folha de novo lançamento', async () => {
    const { fixture } = await criar();
    (fixture.nativeElement.querySelector('[aria-label="Novo lançamento"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Nova despesa');
    expect(texto).toContain('Nova renda');
    expect(texto).toContain('Nova categoria');
  });
});
