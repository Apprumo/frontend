import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaReserva } from './pagina-reserva';

const URL = `${ambiente.apiUrl}/objetivos/`;

describe('PaginaReserva', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaReserva],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('mostra o alvo calculado pela API e cria a reserva com o modelo escolhido', async () => {
    const fixture = TestBed.createComponent(PaginaReserva);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(URL).flush({ mensagem: 'ok', gastos_fixos_atuais: '2000.00', objetivos: [] });
    await fixture.whenStable();
    const previa = http.expectOne((r) => r.url === `${URL}reserva/alvo/`);
    expect(previa.request.params.get('modelo')).toBe('6');
    previa.flush({ mensagem: 'ok', gastos_fixos_atuais: '2000.00', valor_alvo: '12000.00', ja_existe: false });
    await fixture.whenStable();
    expect((fixture.nativeElement.textContent as string).replace(/\s/g, ' ')).toMatch(/R\$ 12\.000,00/);

    const botao = [...fixture.nativeElement.querySelectorAll('button')].find((b: HTMLButtonElement) =>
      b.textContent?.includes('Criar reserva'),
    ) as HTMLButtonElement;
    botao.click();
    const pedido = http.expectOne(URL);
    expect(pedido.request.body).toEqual({
      modelo_reserva: '6',
      data_alvo: null,
      tipo: 'reserva_emergencia',
    });
  });
});
