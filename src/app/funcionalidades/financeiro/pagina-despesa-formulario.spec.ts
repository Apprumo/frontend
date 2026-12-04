import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaDespesaFormulario } from './pagina-despesa-formulario';

describe('PaginaDespesaFormulario', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaDespesaFormulario],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function criar() {
    const fixture = TestBed.createComponent(PaginaDespesaFormulario);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${ambiente.apiUrl}/categorias/`).flush({
      mensagem: 'ok',
      categorias: [{ id: 'c1', nome: 'Casa', criado_em: '2026-01-01T00:00:00Z' }],
    });
    http.expectOne(`${ambiente.apiUrl}/cartoes/`).flush({
      mensagem: 'ok',
      cartoes: [{ id: 'k1', nome: 'Roxo', dia_fechamento: 5, dia_vencimento: 12 }],
    });
    await fixture.whenStable();
    return { fixture, http };
  }

  it('mostra o formulário de nova despesa com as formas do MVP', async () => {
    const { fixture } = await criar();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Nova despesa');
    expect(texto).toContain('À vista');
    expect(texto).toContain('Conta a pagar');
    expect(texto).toContain('+ Adicionar nova categoria…');
    expect(texto).not.toContain('já está paga');
  });

  it('troca o rótulo da data conforme a forma', async () => {
    const { fixture } = await criar();
    expect(fixture.nativeElement.textContent).toContain('Data do pagamento');
    const conta = [...fixture.nativeElement.querySelectorAll('button')].find((b: HTMLButtonElement) =>
      b.textContent?.includes('Conta a pagar'),
    ) as HTMLButtonElement;
    conta.click();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Vencimento');
  });

  it('envia o valor como string decimal e sem usuario', async () => {
    const { fixture, http } = await criar();
    fixture.componentInstance.modelo.set({
      forma_pagamento: 'conta_a_pagar',
      descricao: 'Luz',
      observacao: '',
      valor: '1.234,56',
      categoria: 'c1',
      data: '2099-05-10',
      repeticao: 'fixa',
      cartao: '',
      numero_parcelas: '',
    });
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
    const pedido = http.expectOne(`${ambiente.apiUrl}/despesas/`);
    expect(pedido.request.body.valor).toBe('1234.56');
    expect(pedido.request.body.usuario).toBeUndefined();
    expect(pedido.request.body.usuario_id).toBeUndefined();
    expect(pedido.request.body.cartao).toBeNull();
  });

  it('no parcelado mostra cartão e parcelas e pede os valores ao backend', async () => {
    const { fixture, http } = await criar();
    fixture.componentInstance.modelo.update((m) => ({
      ...m,
      forma_pagamento: 'parcelado',
      valor: '100,00',
      numero_parcelas: '3',
      cartao: 'k1',
    }));
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Número de parcelas');
    expect(fixture.nativeElement.textContent).toContain('Data da compra');
    // A simulação espera o usuário parar de digitar (300 ms).
    await new Promise((resolver) => setTimeout(resolver, 350));
    const pedido = http.expectOne(`${ambiente.apiUrl}/parcelamentos/simular/`);
    expect(pedido.request.body).toEqual({ valor: '100.00', numero_parcelas: 3 });
    pedido.flush({
      mensagem: 'ok',
      numero_parcelas: 3,
      valor_parcela: '33.33',
      valor_ultima: '33.34',
      parcelas: ['33.33', '33.33', '33.34'],
    });
    await fixture.whenStable();
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toMatch(/R\$ 33,34/);
  });
});
