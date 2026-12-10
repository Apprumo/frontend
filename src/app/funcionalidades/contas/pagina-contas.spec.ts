import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaContaFormulario } from './pagina-conta-formulario';
import { PaginaContas } from './pagina-contas';

describe('Contas bancárias', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaContas, PaginaContaFormulario],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('lista as contas com o aviso de mês sem importar', async () => {
    const fixture = TestBed.createComponent(PaginaContas);
    TestBed.inject(HttpTestingController)
      .expectOne(`${ambiente.apiUrl}/contas-bancarias/`)
      .flush({
        mensagem: 'ok',
        contas: [
          {
            id: 'k1',
            banco: 'nubank',
            nome_banco: 'Nubank',
            tipo: 'digital',
            apelido: 'Nubank Ana',
            formatos: { ofx: true, csv: true, pdf_conta: false, pdf_fatura: false },
            ultima_importacao: null,
            importacoes: 0,
            falta_importar_mes: true,
            criado_em: '',
          },
        ],
      });
    await fixture.whenStable();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Nubank Ana');
    expect(texto).toContain('Falta importar o mês passado');
    expect(texto).not.toContain('senha do banco:');
  });

  it('cria a conta sem pedir senha', async () => {
    const fixture = TestBed.createComponent(PaginaContaFormulario);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${ambiente.apiUrl}/importacoes/bancos/`).flush({ mensagem: 'ok', bancos: [] });
    fixture.componentInstance.banco.set('itau');
    fixture.componentInstance.apelido.set('Salário');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('input[type=password]')).toBeNull();
    const salvar = [...fixture.nativeElement.querySelectorAll('button')].find((b: HTMLButtonElement) =>
      b.textContent?.trim() === 'Salvar',
    ) as HTMLButtonElement;
    salvar.click();
    expect(http.expectOne(`${ambiente.apiUrl}/contas-bancarias/`).request.body).toEqual({
      banco: 'itau',
      tipo: 'corrente',
      apelido: 'Salário',
    });
  });
});
