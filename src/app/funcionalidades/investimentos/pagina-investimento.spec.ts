import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaInvestimento } from './pagina-investimento';

const URL = `${ambiente.apiUrl}/investimentos/a1/`;

function ativo(atual: string, resultado: string) {
  return {
    mensagem: 'ok',
    id: 'a1',
    nome: 'PETR4',
    tipo: 'acao',
    instituicao: 'Corretora Y',
    valor_aplicado: '1000.00',
    valor_atual: atual,
    resultado,
    rentabilidade: '-10.00',
    quantidade: '10',
    data_aplicacao_inicial: null,
    observacao: '',
    status: 'ativo',
    criado_em: '2099-01-01T00:00:00Z',
    historico: [
      { id: 'm1', tipo: 'aporte', valor: '1000.00', data: '2099-05-10', tira_do_saldo: false },
    ],
  };
}

describe('PaginaInvestimento', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaInvestimento],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'investimentos/:id', component: PaginaInvestimento }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function criar() {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/investimentos/a1', PaginaInvestimento);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(URL).flush(ativo('900.00', '-100.00'));
    await harness.fixture.whenStable();
    return { fixture: harness.fixture, http };
  }

  function botao(fixture: { nativeElement: HTMLElement }, texto: string): HTMLButtonElement {
    return [...fixture.nativeElement.querySelectorAll('button')].filter(
      (b) => b.textContent?.trim() === texto,
    ).pop() as HTMLButtonElement;
  }

  it('mostra perda em vermelho e o aporte que não saiu do saldo', async () => {
    const { fixture } = await criar();
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toContain('PETR4');
    expect(texto).toContain('-10.00%');
    expect(texto).toContain('não saiu do saldo');
    expect(fixture.nativeElement.querySelector('.apprumo-perda')).toBeTruthy();
  });

  it('aporta mandando valor decimal e a marca de tirar do saldo', async () => {
    const { fixture, http } = await criar();
    botao(fixture, 'Aportar').click();
    await fixture.whenStable();
    const campo = fixture.nativeElement.querySelector('#valor-acao') as HTMLInputElement;
    campo.value = '250,00';
    campo.dispatchEvent(new Event('input'));
    botao(fixture, 'Aportar').click();
    const pedido = http.expectOne(`${URL}aportes/`);
    expect(pedido.request.body.valor).toBe('250.00');
    expect(pedido.request.body.tira_do_saldo).toBe(true);
    pedido.flush({ ...ativo('1150.00', '150.00'), mensagem: 'Aporte registrado.' });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Aporte registrado.');
  });

  it('encerra pela API', async () => {
    const { fixture, http } = await criar();
    botao(fixture, 'Encerrar').click();
    await fixture.whenStable();
    botao(fixture, 'Encerrar ativo').click();
    const pedido = http.expectOne(`${URL}encerrar/`);
    expect(pedido.request.method).toBe('POST');
  });
});
