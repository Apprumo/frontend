import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaRendas } from './pagina-rendas';

describe('PaginaRendas', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaRendas],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('mostra lista vazia quando a API devolve []', async () => {
    const fixture = TestBed.createComponent(PaginaRendas);
    const http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
    http.expectOne((r) => r.url === `${ambiente.apiUrl}/rendas/`).flush({ mensagem: 'ok', mes: '2099-05', rendas: [] });
    http.expectOne((r) => r.url === `${ambiente.apiUrl}/resumo-mes/`).flush({ mensagem: 'ok', total_rendas: '0.00' });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Rendas');
    expect(fixture.nativeElement.textContent).toContain('Nenhuma renda em');
    http.verify();
  });

  it('mostra a renda fixa com o mês de início', async () => {
    const fixture = TestBed.createComponent(PaginaRendas);
    const http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
    http.expectOne((r) => r.url === `${ambiente.apiUrl}/rendas/`).flush({
      mensagem: 'ok',
      mes: '2099-05',
      rendas: [
        {
          id: 'r1',
          descricao: 'Salário',
          valor: '5000.00',
          tipo: 'fixa',
          no_vale: false,
          mes_referencia: '2099-01',
          encerrada_em: null,
          criado_em: '2099-01-01T00:00:00Z',
        },
      ],
    });
    http.expectOne((r) => r.url === `${ambiente.apiUrl}/resumo-mes/`).flush({ mensagem: 'ok', total_rendas: '5000.00' });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Salário');
    expect(fixture.nativeElement.textContent).toContain('todo mês desde 01/2099');
  });
});
