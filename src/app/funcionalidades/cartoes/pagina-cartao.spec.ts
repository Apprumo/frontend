import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaCartao } from './pagina-cartao';

const CARTAO = {
  mensagem: 'ok',
  id: 'k1',
  nome: 'Roxo',
  final: null,
  limite: '5000.00',
  dia_fechamento: 5,
  dia_vencimento: 12,
  criado_em: '2099-01-01T00:00:00Z',
  comprometido: '133.33',
  limite_disponivel: '4866.67',
  fatura_atual: { mes: '2099-05', total: '133.33', situacao: 'aberta', data_vencimento: '2099-05-12' },
};

function fatura(situacao: string) {
  return {
    mensagem: 'ok',
    mes: '2099-05',
    periodo_inicio: '2099-04-06',
    data_fechamento: '2099-05-05',
    data_vencimento: '2099-05-12',
    situacao,
    total: '133.33',
    sua_parte: '133.33',
    de_amigos: '0.00',
    lancamentos: [
      {
        id: 'd1',
        descricao: 'Geladeira',
        observacao: '',
        categoria: { id: 'c1', nome: 'Casa' },
        data: '2099-05-01',
        valor: '33.33',
        tipo: 'parcela',
        parcela: { numero: 1, total: 3 },
      },
      {
        id: 'd2',
        descricao: 'Mercado',
        observacao: 'do mês',
        categoria: { id: 'c2', nome: 'Mercado' },
        data: '2099-05-02',
        valor: '100.00',
        tipo: 'compra',
        parcela: null,
      },
    ],
  };
}

describe('PaginaCartao', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaCartao],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'cartoes/:id', component: PaginaCartao }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function criar() {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/cartoes/k1', PaginaCartao);
    const fixture = harness.fixture;
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${ambiente.apiUrl}/cartoes/k1/`).flush(CARTAO);
    await fixture.whenStable();
    http.expectOne(`${ambiente.apiUrl}/cartoes/k1/faturas/2099-05/`).flush(fatura('aberta'));
    await fixture.whenStable();
    return { fixture, http };
  }

  it('abre na fatura atual e mostra a parcela só como linha da compra', async () => {
    const { fixture } = await criar();
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toContain('Roxo');
    expect(texto).toContain('Aberta');
    expect(texto).toContain('parcela 1/3');
    expect(texto).toMatch(/R\$ 133,33/);
  });

  it('marca a fatura como paga pela API', async () => {
    const { fixture, http } = await criar();
    const botao = [...fixture.nativeElement.querySelectorAll('button')].find((b: HTMLButtonElement) =>
      b.textContent?.includes('Marcar fatura como paga'),
    ) as HTMLButtonElement;
    botao.click();
    http.expectOne(`${ambiente.apiUrl}/cartoes/k1/faturas/2099-05/pagar/`).flush(fatura('paga'));
    http.expectOne(`${ambiente.apiUrl}/cartoes/k1/`).flush(CARTAO);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Tirar marca de paga');
  });
});
