import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaInvestimentos } from './pagina-investimentos';

const ATIVO = {
  id: 'a1',
  nome: 'Tesouro Selic',
  tipo: 'tesouro',
  instituicao: 'Banco X',
  valor_aplicado: '1000.00',
  valor_atual: '1100.00',
  resultado: '100.00',
  rentabilidade: '10.00',
  quantidade: null,
  data_aplicacao_inicial: null,
  observacao: '',
  status: 'ativo',
  criado_em: '2099-01-01T00:00:00Z',
};

const DEMONSTRATIVO = {
  mensagem: 'ok',
  ativos: [ATIVO],
  totais: { aplicado: '1000.00', atual: '1100.00', resultado: '100.00', rentabilidade: '10.00' },
  distribuicao: {
    tipo: [{ chave: 'tesouro', nome: 'Tesouro Direto', valor: '1100.00', percentual: '100.00' }],
    ativo: [{ chave: 'a1', nome: 'Tesouro Selic', valor: '1100.00', percentual: '100.00' }],
    instituicao: [{ chave: 'banco x', nome: 'Banco X', valor: '1100.00', percentual: '100.00' }],
  },
};

const GRAFICO = {
  tipo: 'rosca',
  agrupar: 'tipo',
  cores: 'tema',
  cores_personalizadas: [],
  mostrar_valores: true,
  mostrar_percentuais: true,
};

describe('PaginaInvestimentos', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaInvestimentos],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function criar() {
    const fixture = TestBed.createComponent(PaginaInvestimentos);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${ambiente.apiUrl}/investimentos/demonstrativo/`).flush(DEMONSTRATIVO);
    http.expectOne(`${ambiente.apiUrl}/auth/usuario/painel/`).flush({
      mensagem: 'ok',
      quadros: [],
      resumo: [],
      grafico_carteira: GRAFICO,
      atualizado_em: null,
    });
    await fixture.whenStable();
    return { fixture, http };
  }

  function botao(fixture: { nativeElement: HTMLElement }, texto: string): HTMLButtonElement {
    return [...fixture.nativeElement.querySelectorAll('button')].find((b) =>
      b.textContent?.trim().startsWith(texto),
    ) as HTMLButtonElement;
  }

  it('mostra totais, rentabilidade em verde e o gráfico vindos da API', async () => {
    const { fixture } = await criar();
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toContain('Patrimônio investido');
    expect(texto).toMatch(/R\$ 1\.100,00/);
    expect(texto).toContain('10.00%');
    expect(texto).toContain('Tesouro Direto');
    expect(fixture.nativeElement.querySelector('.apprumo-ganho')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('svg path')).toBeTruthy();
  });

  it('salva a personalização do gráfico na preferência do painel', async () => {
    const { fixture, http } = await criar();
    botao(fixture, 'Personalizar gráfico').click();
    await fixture.whenStable();
    botao(fixture, 'Barras').click();
    botao(fixture, 'Instituição').click();
    await fixture.whenStable();
    botao(fixture, 'Salvar').click();
    const pedido = http.expectOne(`${ambiente.apiUrl}/auth/usuario/painel/`);
    expect(pedido.request.method).toBe('PATCH');
    expect(pedido.request.body.grafico_carteira.tipo).toBe('barras');
    expect(pedido.request.body.grafico_carteira.agrupar).toBe('instituicao');
  });
});
