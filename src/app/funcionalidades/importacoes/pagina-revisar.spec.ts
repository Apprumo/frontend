import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaRevisar } from './pagina-revisar';

const API = ambiente.apiUrl;

const IMPORTACAO = {
  id: 'i1',
  tipo: 'conta',
  conta: { id: 'k1', nome: 'Itaú' },
  cartao: null,
  periodo_inicio: '2099-05-01',
  periodo_fim: '2099-05-31',
  formato: 'ofx',
  situacao: 'revisao',
  quantidade: 0,
  criado_em: '2099-06-01T00:00:00Z',
  confirmada_em: null,
  linhas: [
    { indice: 0, data: '2099-05-10', descricao: 'Padaria', valor: '45.90', vira: 'despesa', situacao: 'novo', selecionada: true, categoria: null, categoria_nome: null, investimento: null, compartilhamento: null },
    { indice: 1, data: '2099-05-15', descricao: 'Pix recebido', valor: '1500.00', vira: 'renda', situacao: 'novo', selecionada: true, categoria: null, categoria_nome: null, investimento: null, compartilhamento: null },
  ],
  totais: { selecionados: 2, despesas: '45.90', entradas: '1500.00', a_receber: '0.00' },
};

describe('PaginaRevisar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaRevisar],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'importar/revisar/:id', component: PaginaRevisar }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function criar() {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/importar/revisar/i1', PaginaRevisar);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API}/importacoes/i1/`).flush(IMPORTACAO);
    http.expectOne(`${API}/categorias/`).flush({ mensagem: 'ok', categorias: [] });
    http.expectOne((r) => r.url === `${API}/investimentos/`).flush({ mensagem: 'ok', investimentos: [] });
    await harness.fixture.whenStable();
    return { fixture: harness.fixture, http };
  }

  it('mostra totais da API e tudo marcado', async () => {
    const { fixture } = await criar();
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toMatch(/R\$ 1\.500,00/);
    const caixas = fixture.nativeElement.querySelectorAll('tbody input[type=checkbox]');
    expect([...caixas].every((c) => (c as HTMLInputElement).checked)).toBe(true);
  });

  it('desmarcar todos e confirmar chamam a API', async () => {
    const { fixture, http } = await criar();
    const botao = (texto: string) =>
      [...fixture.nativeElement.querySelectorAll('button')].find((b) =>
        (b as HTMLButtonElement).textContent?.includes(texto),
      ) as HTMLButtonElement;
    botao('Desmarcar todos').click();
    expect(http.expectOne(`${API}/importacoes/i1/marcar/`).request.body).toEqual({ selecionada: false });
    botao('Confirmar importação').click();
    const pedido = http.expectOne(`${API}/importacoes/i1/confirmar/`);
    pedido.flush({ mensagem: '2 lançamento(s) importado(s).', quantidade: 2, compartilhadas: 0 });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('2 lançamento(s) importado(s).');
  });

  it('planilha mostra a categoria nova que vai ser criada', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/importar/revisar/i1', PaginaRevisar);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API}/importacoes/i1/`).flush({
      ...IMPORTACAO,
      tipo: 'planilha',
      conta: null,
      formato: 'xlsx',
      linhas: [{ ...IMPORTACAO.linhas[0], vira: 'despesa_vale', categoria_nome: 'Padaria e café' }],
    });
    http.expectOne(`${API}/categorias/`).flush({ mensagem: 'ok', categorias: [] });
    http.expectOne((r) => r.url === `${API}/investimentos/`).flush({ mensagem: 'ok', investimentos: [] });
    await harness.fixture.whenStable();
    const texto = harness.fixture.nativeElement.textContent as string;
    expect(texto).toContain('Planilha');
    expect(texto).toContain('Nova: Padaria e café');
    expect(texto).toContain('Despesa no vale');
  });
});
