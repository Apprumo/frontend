import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { mesAtual } from '../../compartilhado/mes';
import { ambiente } from '../../nucleo/ambiente';
import { PaginaObjetivos } from './pagina-objetivos';

const URL = `${ambiente.apiUrl}/objetivos/`;

const VIAGEM = {
  id: 'o1',
  nome: 'Viagem',
  tipo: 'objetivo',
  descricao: '',
  valor_alvo: '1000.00',
  data_alvo: '2099-12',
  modelo_reserva: null,
  meses_reserva: null,
  valor_fixo_reserva: null,
  status: 'ativo',
  guardado: '400.00',
  falta: '600.00',
  progresso: '40',
  media_mensal: '100.00',
  meses_restantes: 6,
  valor_planejado_mes: '100.00',
  previsao_conclusao: '2099-12',
  criado_em: '2099-01-01T00:00:00Z',
};

function confirmacoes(situacao: string, enviado: string | null = null) {
  return {
    mensagem: 'ok',
    mes: mesAtual(),
    data_lembrete: `${mesAtual()}-05`,
    confirmacoes: [
      {
        objetivo: { id: 'o1', nome: 'Viagem' },
        valor_planejado: '100.00',
        situacao,
        valor_enviado: enviado,
      },
    ],
  };
}

describe('PaginaObjetivos', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaObjetivos],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function criar() {
    const fixture = TestBed.createComponent(PaginaObjetivos);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(URL).flush({ mensagem: 'ok', gastos_fixos_atuais: '0.00', objetivos: [VIAGEM] });
    http.expectOne(`${URL}guardar-todo-mes/`).flush({
      mensagem: 'ok',
      dia_lembrete: 5,
      itens: [{ objetivo: { id: 'o1', nome: 'Viagem' }, valor_planejado: '100.00' }],
    });
    http
      .expectOne((r) => r.url === `${URL}guardar-todo-mes/confirmacoes/` && r.method === 'GET')
      .flush(confirmacoes('pendente'));
    await fixture.whenStable();
    return { fixture, http };
  }

  function botao(fixture: { nativeElement: HTMLElement }, texto: string): HTMLButtonElement {
    return [...fixture.nativeElement.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(texto),
    ) as HTMLButtonElement;
  }

  it('lista os objetivos com o progresso vindo da API e oferece a reserva', async () => {
    const { fixture } = await criar();
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toContain('Viagem');
    expect(texto).toMatch(/R\$ 400,00/);
    expect(texto).toContain('40%');
    expect(texto).toContain('Reserva de emergência');
  });

  it('salva o plano com dia numérico e valores em string decimal', async () => {
    const { fixture, http } = await criar();
    botao(fixture, 'Guardar todo mês').click();
    await fixture.whenStable();
    botao(fixture, 'Salvar plano').click();
    const pedido = http.expectOne(`${URL}guardar-todo-mes/`);
    expect(pedido.request.method).toBe('PATCH');
    expect(pedido.request.body).toEqual({
      dia_lembrete: 5,
      itens: [{ objetivo: 'o1', valor_planejado: '100.00' }],
    });
  });

  it('confirma o valor planejado do mês', async () => {
    const { fixture, http } = await criar();
    botao(fixture, 'Guardar todo mês').click();
    await fixture.whenStable();
    botao(fixture, 'Confirmar').click();
    const pedido = http.expectOne(
      (r) => r.url === `${URL}guardar-todo-mes/confirmacoes/` && r.method === 'POST',
    );
    expect(pedido.request.body).toEqual({ objetivo: 'o1', mes: mesAtual(), situacao: 'confirmado' });
    pedido.flush(confirmacoes('confirmado', '100.00'));
    http.expectOne(URL).flush({ mensagem: 'ok', gastos_fixos_atuais: '0.00', objetivos: [VIAGEM] });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Corrigir');
  });
});
