import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaParcelas } from './pagina-parcelas';

function parcelas(situacoes: string[], pagas: number) {
  return {
    mensagem: 'ok',
    despesa: {
      id: 'd1',
      descricao: 'Geladeira',
      valor_total: '100.00',
      numero_parcelas: 3,
      data: '2099-05-01',
      cartao: { id: 'k1', nome: 'Roxo' },
    },
    pagas,
    ja_pago: pagas ? '33.33' : '0.00',
    falta_pagar: pagas ? '66.67' : '100.00',
    parcelas: situacoes.map((situacao, i) => ({
      id: `p${i + 1}`,
      numero: i + 1,
      valor: i === 2 ? '33.34' : '33.33',
      mes_fatura: `2099-0${5 + i}`,
      vencimento: `2099-0${5 + i}-12`,
      situacao,
      paga_em: null,
    })),
  };
}

describe('PaginaParcelas', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaParcelas],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'despesas/:id/parcelas', component: PaginaParcelas }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('mostra as situações e paga a próxima pela API', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/despesas/d1/parcelas', PaginaParcelas);
    const fixture = harness.fixture;
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne(`${ambiente.apiUrl}/despesas/d1/parcelas/`)
      .flush(parcelas(['proxima', 'futura', 'futura'], 0));
    await fixture.whenStable();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Próxima parcela');
    expect(texto).toContain('Parcela futura');
    expect(texto).toContain('Pagar próxima parcela');

    const pagar = [...fixture.nativeElement.querySelectorAll('button')].find(
      (b: HTMLButtonElement) => b.textContent?.trim() === 'Pagar parcela',
    ) as HTMLButtonElement;
    pagar.click();
    http
      .expectOne(`${ambiente.apiUrl}/despesas/d1/parcelas/pagar-proxima/`)
      .flush(parcelas(['paga', 'proxima', 'futura'], 1));
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Desfazer o último pagamento');
    http.verify();
  });
});
