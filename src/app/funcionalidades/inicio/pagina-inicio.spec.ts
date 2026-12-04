import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaInicio } from './pagina-inicio';

function resumo(campos: Record<string, unknown> = {}) {
  return {
    mensagem: 'ok',
    mes: '2099-05',
    total_rendas: '5300.00',
    total_despesas: '350.35',
    despesas_pagas: '300.10',
    despesas_a_pagar: '50.25',
    despesas_atrasadas: '0.00',
    guardado_no_mes: '0.00',
    investido_no_mes: '0.00',
    saldo_atual: '4999.90',
    saldo_previsto: '4949.65',
    comprometido: '50.25',
    quantidade_despesas: 3,
    quantidade_rendas: 2,
    gastos_por_categoria: [
      { categoria: { id: 'c1', nome: 'Casa' }, total: '250.25', percentual: '71.4' },
      { categoria: { id: 'c2', nome: 'Mercado' }, total: '100.10', percentual: '28.6' },
    ],
    proximas_a_pagar: [
      { tipo: 'despesa', id: 'd1', descricao: 'Luz', valor: '50.25', data_no_mes: '2099-05-20', situacao: 'a_pagar' },
    ],
    ...campos,
  };
}

describe('PaginaInicio', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaInicio],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function criar(dados: ReturnType<typeof resumo>) {
    const fixture = TestBed.createComponent(PaginaInicio);
    const http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
    http.expectOne((r) => r.url === `${ambiente.apiUrl}/resumo-mes/`).flush(dados);
    await fixture.whenStable();
    return fixture;
  }

  it('mostra os números que a API devolveu, sem inventar', async () => {
    const fixture = await criar(resumo());
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toContain('Início');
    expect(texto).toMatch(/R\$ 4\.949,65/);
    expect(texto).toMatch(/R\$ 4\.999,90/);
    expect(texto).toContain('Casa');
    expect(texto).toContain('71.4%');
    expect(texto).toContain('Luz');
  });

  it('mostra o mês vazio quando não há lançamentos', async () => {
    const fixture = await criar(
      resumo({ quantidade_despesas: 0, quantidade_rendas: 0, gastos_por_categoria: [], proximas_a_pagar: [] }),
    );
    expect(fixture.nativeElement.textContent).toContain('Nada lançado em');
  });

  it('saldo negativo usa a cor de perda', async () => {
    const fixture = await criar(resumo({ saldo_atual: '-10.00' }));
    expect(fixture.nativeElement.querySelector('.apprumo-perda')).not.toBeNull();
  });
});
