import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaObjetivoFormulario } from './pagina-objetivo-formulario';

const URL = `${ambiente.apiUrl}/objetivos/`;

describe('PaginaObjetivoFormulario', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaObjetivoFormulario],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('pede a média à API e cria o objetivo com tipo, valor e mês', async () => {
    const fixture = TestBed.createComponent(PaginaObjetivoFormulario);
    const http = TestBed.inject(HttpTestingController);
    fixture.componentInstance.modelo.set({
      nome: 'Viagem',
      valor_alvo: '1.200,00',
      data_alvo: '2099-12',
      descricao: '',
      status: 'ativo',
    });
    await fixture.whenStable();
    const previa = http.expectOne((r) => r.url === `${URL}media/`);
    expect(previa.request.params.get('valor_alvo')).toBe('1200.00');
    expect(previa.request.params.get('data_alvo')).toBe('2099-12');
    previa.flush({ mensagem: 'ok', media_mensal: '100.00', meses_restantes: 12 });
    await fixture.whenStable();
    expect((fixture.nativeElement.textContent as string).replace(/\s/g, ' ')).toMatch(/R\$ 100,00/);

    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
    const pedido = http.expectOne(URL);
    expect(pedido.request.body).toEqual({
      nome: 'Viagem',
      valor_alvo: '1200.00',
      data_alvo: '2099-12',
      descricao: '',
      tipo: 'objetivo',
    });
  });
});
