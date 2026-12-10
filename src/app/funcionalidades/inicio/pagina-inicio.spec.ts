import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaInicio } from './pagina-inicio';
import { painelPadrao } from './painel-config';

function painel(resumo: Record<string, unknown> = {}) {
  return {
    mensagem: 'ok',
    mes: '2099-05',
    resumo: {
      rendas: '5300.00',
      despesas: '350.35',
      pagas: '300.10',
      a_pagar: '50.25',
      guardado: '0.00',
      investido: '0.00',
      saldo_atual: '4999.90',
      saldo_previsto: '4949.65',
      faturas: '0.00',
      amigos: '0.00',
      vale: { rendas: '0.00', despesas: '0.00', saldo: '0.00' },
      ...resumo,
    },
    categorias: [
      { categoria: { id: 'c1', nome: 'Casa' }, total: '250.25', percentual: '71.4' },
      { categoria: { id: 'c2', nome: 'Mercado' }, total: '100.10', percentual: '28.6' },
    ],
    proximas: [
      { tipo: 'despesa', id: 'd1', descricao: 'Luz', valor: '50.25', data_no_mes: '2099-05-20', situacao: 'a_pagar' },
    ],
    seis_meses: [],
    objetivos: [],
    carteira: {
      totais: { aplicado: '0.00', atual: '0.00', resultado: '0.00', rentabilidade: '0.00' },
      distribuicao: { tipo: [], ativo: [], instituicao: [] },
    },
    faturas: [],
    amigos: {
      resumo: { te_devem: '0.00', voce_deve: '0.00', aguardando: '0.00', para_responder: 0 },
      amigos: [],
    },
  };
}

const GRAFICO = {
  tipo: 'rosca',
  agrupar: 'tipo',
  cores: 'tema',
  cores_personalizadas: [],
  mostrar_valores: true,
  mostrar_percentuais: true,
};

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

  async function criar(dados = painel()) {
    const fixture = TestBed.createComponent(PaginaInicio);
    const http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
    http.expectOne(`${ambiente.apiUrl}/auth/usuario/painel/`).flush({
      mensagem: 'ok',
      ...painelPadrao(),
      grafico_carteira: GRAFICO,
      atualizado_em: null,
    });
    http.expectOne((r) => r.url === `${ambiente.apiUrl}/painel/`).flush(dados);
    await fixture.whenStable();
    return { fixture, http };
  }

  function botao(fixture: { nativeElement: HTMLElement }, texto: string): HTMLButtonElement {
    return [...fixture.nativeElement.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(texto),
    ) as HTMLButtonElement;
  }

  it('mostra os números que a API devolveu, sem inventar', async () => {
    const { fixture } = await criar();
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toContain('Início');
    expect(texto).toMatch(/R\$ 4\.949,65/);
    expect(texto).toMatch(/R\$ 4\.999,90/);
    expect(texto).toContain('Casa');
    expect(texto).toContain('71.4%');
    expect(texto).toContain('Luz');
  });

  it('mostra o mês vazio quando não há lançamentos', async () => {
    const { fixture } = await criar(painel({ rendas: '0.00', despesas: '0.00' }));
    expect(fixture.nativeElement.textContent).toContain('Nada lançado em');
  });

  it('saldo negativo usa a cor de perda', async () => {
    const { fixture } = await criar(painel({ pagas: '-10.00' }));
    expect(fixture.nativeElement.querySelector('.apprumo-perda')).not.toBeNull();
  });

  it('personalizar: ocultar um quadro e concluir salva a preferência', async () => {
    const { fixture, http } = await criar();
    botao(fixture, 'Personalizar painel').click();
    await fixture.whenStable();
    const ocultar = [...fixture.nativeElement.querySelectorAll('section')]
      .find((s: HTMLElement) => s.getAttribute('aria-label') === 'Próximas a pagar')
      ?.querySelector('button.ml-auto') as HTMLButtonElement;
    ocultar.click();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Adicionar quadro');
    botao(fixture, 'Concluir').click();
    const pedido = http.expectOne(`${ambiente.apiUrl}/auth/usuario/painel/`);
    expect(pedido.request.method).toBe('PATCH');
    const proximas = pedido.request.body.quadros.find((q: { id: string }) => q.id === 'proximas');
    expect(proximas.visivel).toBe(false);
    expect(pedido.request.body.resumo.length).toBe(9);
  });
});
