import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaCategorias } from './pagina-categorias';

describe('PaginaCategorias', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaCategorias],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('mostra lista vazia quando a API devolve []', async () => {
    const fixture = TestBed.createComponent(PaginaCategorias);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${ambiente.apiUrl}/categorias/`).flush({ mensagem: 'ok', categorias: [] });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Categorias');
    expect(fixture.nativeElement.textContent).toContain('Nenhuma categoria. Crie uma para lançar despesas.');
    http.verify();
  });

  it('lista as categorias do usuário', async () => {
    const fixture = TestBed.createComponent(PaginaCategorias);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${ambiente.apiUrl}/categorias/`).flush({
      mensagem: 'ok',
      categorias: [{ id: 'c1', nome: 'Mercado', criado_em: '2026-01-01T00:00:00Z' }],
    });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Mercado');
  });
});
