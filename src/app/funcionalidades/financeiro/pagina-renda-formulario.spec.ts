import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaRendaFormulario } from './pagina-renda-formulario';

describe('PaginaRendaFormulario', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaRendaFormulario],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('mostra o formulário de nova renda com fixa e extra', async () => {
    const fixture = TestBed.createComponent(PaginaRendaFormulario);
    await fixture.whenStable();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Nova renda');
    expect(texto).toContain('Fixa');
    expect(texto).toContain('Extra');
  });

  it('envia o mês de referência como AAAA-MM', async () => {
    const fixture = TestBed.createComponent(PaginaRendaFormulario);
    const http = TestBed.inject(HttpTestingController);
    fixture.componentInstance.modelo.set({
      descricao: 'Freela',
      valor: '800',
      tipo: 'extra',
      no_vale: false,
      mes_referencia: '2099-05',
    });
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
    const pedido = http.expectOne(`${ambiente.apiUrl}/rendas/`);
    expect(pedido.request.body).toEqual({
      descricao: 'Freela',
      valor: '800',
      tipo: 'extra',
      mes_referencia: '2099-05',
    });
  });
});
