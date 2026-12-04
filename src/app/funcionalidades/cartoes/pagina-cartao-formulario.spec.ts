import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaCartaoFormulario } from './pagina-cartao-formulario';

describe('PaginaCartaoFormulario', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaCartaoFormulario],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('não pede número completo, validade nem código', async () => {
    const fixture = TestBed.createComponent(PaginaCartaoFormulario);
    await fixture.whenStable();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Novo cartão');
    expect(texto).toContain('Final do número');
    expect(fixture.nativeElement.querySelectorAll('input').length).toBe(5);
  });

  it('envia dias como número, limite como string decimal e final vazio como null', async () => {
    const fixture = TestBed.createComponent(PaginaCartaoFormulario);
    const http = TestBed.inject(HttpTestingController);
    fixture.componentInstance.modelo.set({
      nome: 'Roxo',
      final: '',
      limite: '5.000,00',
      dia_fechamento: '5',
      dia_vencimento: '12',
    });
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
    const pedido = http.expectOne(`${ambiente.apiUrl}/cartoes/`);
    expect(pedido.request.body).toEqual({
      nome: 'Roxo',
      final: null,
      limite: '5000.00',
      dia_fechamento: 5,
      dia_vencimento: 12,
    });
  });
});
