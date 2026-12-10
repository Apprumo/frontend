import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaDespesas } from './pagina-despesas';

const RESUMO = {
  mensagem: 'ok',
  mes: '2099-05',
  total_rendas: '0.00',
  total_despesas: '200.00',
  despesas_pagas: '50.00',
  despesas_a_pagar: '150.00',
  despesas_atrasadas: '0.00',
  guardado_no_mes: '0.00',
  investido_no_mes: '0.00',
  saldo_atual: '-50.00',
  saldo_previsto: '-200.00',
  comprometido: '150.00',
  vale: { rendas: '0.00', despesas: '0.00', saldo: '0.00' },
  quantidade_despesas: 2,
  quantidade_rendas: 0,
  gastos_por_categoria: [],
  proximas_a_pagar: [],
};

describe('PaginaDespesas', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaDespesas],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function criar(despesas: unknown[]) {
    const fixture = TestBed.createComponent(PaginaDespesas);
    const http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
    http.expectOne((r) => r.url === `${ambiente.apiUrl}/despesas/`).flush({ mensagem: 'ok', mes: '2099-05', despesas });
    http.expectOne((r) => r.url === `${ambiente.apiUrl}/resumo-mes/`).flush(RESUMO);
    await fixture.whenStable();
    return { fixture, http };
  }

  it('mostra o mês vazio quando a API devolve []', async () => {
    const { fixture, http } = await criar([]);
    expect(fixture.nativeElement.textContent).toContain('Despesas');
    expect(fixture.nativeElement.textContent).toContain('Nenhum lançamento em');
    http.verify();
  });

  it('mostra os totais vindos da API sem somar no cliente', async () => {
    const { fixture } = await criar([]);
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toMatch(/R\$ 200,00/);
    expect(texto).toMatch(/R\$ 150,00/);
  });

  it('marca conta a pagar como paga pela API e não mostra o botão na à vista', async () => {
    const { fixture, http } = await criar([
      {
        id: 'd1',
        descricao: 'Luz',
        observacao: '',
        valor: '150.00',
        categoria: { id: 'c1', nome: 'Casa' },
        forma_pagamento: 'conta_a_pagar',
        repeticao: 'fixa',
        data: '2099-05-10',
        data_no_mes: '2099-05-10',
        situacao: 'a_pagar',
        encerrada_em: null,
      },
      {
        id: 'd2',
        descricao: 'Pão',
        observacao: '',
        valor: '50.00',
        categoria: { id: 'c2', nome: 'Mercado' },
        forma_pagamento: 'a_vista',
        repeticao: 'variavel',
        data: '2099-05-02',
        data_no_mes: '2099-05-02',
        situacao: 'paga',
        encerrada_em: null,
      },
    ]);
    expect(fixture.nativeElement.querySelector('[aria-label="Marcar como paga: Pão"]')).toBeNull();
    (fixture.nativeElement.querySelector('[aria-label="Marcar como paga: Luz"]') as HTMLButtonElement).click();
    const pedido = http.expectOne(`${ambiente.apiUrl}/despesas/d1/pagar/`);
    expect(pedido.request.body.mes).toMatch(/^\d{4}-\d{2}$/);
    pedido.flush({ mensagem: 'ok', situacao: 'paga' });
    http.expectOne((r) => r.url === `${ambiente.apiUrl}/resumo-mes/`).flush(RESUMO);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[aria-label="Tirar marca de paga: Luz"]')).not.toBeNull();
  });
});
