import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaObjetivo } from './pagina-objetivo';

const URL = `${ambiente.apiUrl}/objetivos/o1/`;

function objetivo(guardado: string, historico: unknown[] = []) {
  return {
    mensagem: 'ok',
    id: 'o1',
    nome: 'Viagem',
    tipo: 'objetivo',
    descricao: 'Férias',
    valor_alvo: '1000.00',
    data_alvo: '2099-12',
    modelo_reserva: null,
    meses_reserva: null,
    valor_fixo_reserva: null,
    status: 'ativo',
    guardado,
    falta: '600.00',
    progresso: '40',
    media_mensal: '100.00',
    meses_restantes: 6,
    valor_planejado_mes: null,
    previsao_conclusao: '2099-12',
    criado_em: '2099-01-01T00:00:00Z',
    historico,
  };
}

describe('PaginaObjetivo', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaObjetivo],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'objetivos/:id', component: PaginaObjetivo }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function criar() {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/objetivos/o1', PaginaObjetivo);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(URL).flush(objetivo('400.00'));
    await harness.fixture.whenStable();
    return { fixture: harness.fixture, http };
  }

  it('mostra guardado, alvo e média vindos da API', async () => {
    const { fixture } = await criar();
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toContain('Viagem');
    expect(texto).toMatch(/R\$ 400,00/);
    expect(texto).toMatch(/R\$ 100,00/);
    expect(texto).toContain('Nada guardado ainda');
  });

  it('guarda dinheiro enviando o valor como string decimal', async () => {
    const { fixture, http } = await criar();
    const campo = fixture.nativeElement.querySelector('#valor-guardar') as HTMLInputElement;
    campo.value = '1.250,50';
    campo.dispatchEvent(new Event('input'));
    const botao = [...fixture.nativeElement.querySelectorAll('button')].find(
      (b: HTMLButtonElement) => b.textContent?.trim() === 'Guardar',
    ) as HTMLButtonElement;
    botao.click();
    const pedido = http.expectOne(`${URL}aportes/`);
    expect(pedido.request.body).toEqual({ valor: '1250.50' });
    pedido.flush(
      objetivo('1650.50', [
        { id: 'm1', tipo: 'aporte', valor: '1250.50', data: '2099-05-10', origem: 'manual' },
      ]),
    );
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Guardado em 10/05');
  });

  it('guarda dinheiro de antes sem tirar do saldo do mês', async () => {
    const { fixture, http } = await criar();
    const campo = fixture.nativeElement.querySelector('#valor-guardar') as HTMLInputElement;
    campo.value = '4000';
    campo.dispatchEvent(new Event('input'));
    const marca = fixture.nativeElement.querySelector('#ja-guardado') as HTMLInputElement;
    marca.checked = true;
    marca.dispatchEvent(new Event('change'));
    const botao = [...fixture.nativeElement.querySelectorAll('button')].find(
      (b: HTMLButtonElement) => b.textContent?.trim() === 'Guardar',
    ) as HTMLButtonElement;
    botao.click();
    const pedido = http.expectOne(`${URL}aportes/`);
    expect(pedido.request.body).toEqual({ valor: '4000', tira_do_saldo: false });
    pedido.flush(
      objetivo('4000.00', [
        { id: 'm1', tipo: 'aporte', valor: '4000.00', data: '2099-05-10', origem: 'saldo_inicial' },
      ]),
    );
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('já guardado antes');
  });
});
