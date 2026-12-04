import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaCartoes } from './pagina-cartoes';

describe('PaginaCartoes', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaCartoes],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('mostra lista vazia quando a API devolve []', async () => {
    const fixture = TestBed.createComponent(PaginaCartoes);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${ambiente.apiUrl}/cartoes/`).flush({ mensagem: 'ok', cartoes: [] });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Nenhum cartão cadastrado.');
    http.verify();
  });

  it('cada cartão é um bloco que abre a fatura, com os valores da API', async () => {
    const fixture = TestBed.createComponent(PaginaCartoes);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${ambiente.apiUrl}/cartoes/`).flush({
      mensagem: 'ok',
      cartoes: [
        {
          id: 'k1',
          nome: 'Roxo',
          final: '1234',
          limite: '5000.00',
          dia_fechamento: 5,
          dia_vencimento: 12,
          criado_em: '2099-01-01T00:00:00Z',
          comprometido: '1400.00',
          limite_disponivel: '3600.00',
          fatura_atual: { mes: '2099-05', total: '1100.00', situacao: 'aberta', data_vencimento: '2099-05-12' },
        },
      ],
    });
    await fixture.whenStable();
    const bloco: HTMLAnchorElement = fixture.nativeElement.querySelector('a[href="/cartoes/k1"]');
    expect(bloco).not.toBeNull();
    const texto = bloco.textContent!.replace(/\s/g, ' ');
    expect(texto).toContain('final 1234');
    expect(texto).toMatch(/R\$ 3\.600,00/);
    expect(texto).toContain('Aberta');
  });
});
