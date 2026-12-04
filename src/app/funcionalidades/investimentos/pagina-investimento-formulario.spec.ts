import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaInvestimentoFormulario } from './pagina-investimento-formulario';

describe('PaginaInvestimentoFormulario', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaInvestimentoFormulario],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('cadastra com valores em string decimal e a marca de tirar do saldo', async () => {
    const fixture = TestBed.createComponent(PaginaInvestimentoFormulario);
    const http = TestBed.inject(HttpTestingController);
    fixture.componentInstance.modelo.set({
      nome: 'Tesouro Selic',
      tipo: 'tesouro',
      instituicao: 'Banco X',
      valor_aplicado: '1.000,00',
      valor_atual: '1.050,00',
      quantidade: '0,5',
      data_aplicacao_inicial: '',
      observacao: '',
      tira_do_saldo: false,
    });
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
    const pedido = http.expectOne(`${ambiente.apiUrl}/investimentos/`);
    expect(pedido.request.body).toEqual({
      nome: 'Tesouro Selic',
      tipo: 'tesouro',
      instituicao: 'Banco X',
      quantidade: '0.5',
      data_aplicacao_inicial: null,
      observacao: '',
      valor_aplicado: '1000.00',
      valor_atual: '1050.00',
      tira_do_saldo: false,
    });
  });
});
