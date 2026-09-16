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
    sessionStorage.clear();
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
    sessionStorage.clear();
  });

  it('mostra a barra lateral do MVP e itens em breve desabilitados', async () => {
    const fixture = TestBed.createComponent(LayoutApp);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(`${ambiente.apiUrl}/auth/usuario/`).flush({
      id: '1',
      nome: 'Ana',
      email: 'ana@example.com',
      criado_em: '2026-01-01T00:00:00Z',
    });
    await fixture.whenStable();
    fixture.detectChanges();

    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Início');
    expect(texto).toContain('Despesas');
    expect(texto).toContain('Rendas');
    expect(texto).toContain('Categorias');
    expect(texto).toContain('Conta');
    expect(texto).toContain('Cartões');
    expect(texto).toContain('Sair');
    expect(texto).toContain('Ana');
    const cartoes = [...fixture.nativeElement.querySelectorAll('button')].find((el: HTMLButtonElement) =>
      el.textContent?.includes('Cartões'),
    );
    expect(cartoes?.disabled).toBe(true);
    http.verify();
  });
});
