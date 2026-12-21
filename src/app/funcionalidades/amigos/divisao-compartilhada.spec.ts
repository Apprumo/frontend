import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { DivisaoCompartilhada } from './divisao-compartilhada';

describe('DivisaoCompartilhada', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DivisaoCompartilhada],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('pede as partes à API e mostra só a porcentagem na divisão por renda', async () => {
    const fixture = TestBed.createComponent(DivisaoCompartilhada);
    const http = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('valor', '100,00');
    fixture.componentRef.setInput('data', '2099-05-10');
    fixture.componentInstance.pedido.set({ divisao: 'renda', amigos: ['a1'] });
    await fixture.whenStable();
    http.expectOne(`${ambiente.apiUrl}/amigos/`).flush({
      mensagem: 'ok',
      resumo: { te_devem: '0.00', voce_deve: '0.00', aguardando: '0.00', para_responder: 0 },
      amigos: [{ id: 'a1', nome: 'Bia', email: 'b@x.com', te_deve: '0.00', voce_deve: '0.00', aguardando: '0.00' }],
      convites_enviados: [],
      convites_recebidos: [],
    });
    const simulacao = http.expectOne(`${ambiente.apiUrl}/despesas/simular-divisao/`);
    expect(simulacao.request.body.valor).toBe('100.00');
    expect(simulacao.request.body.amigos).toEqual(['a1']);
    simulacao.flush({
      mensagem: 'ok',
      sua_parte: '75.00',
      partes: [{ amigo: { id: 'a1', nome: 'Bia' }, valor: '25.00', percentual: '25.00' }],
    });
    await fixture.whenStable();
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toContain('25.00%');
    expect(texto).toMatch(/R\$ 75,00/);
    expect(texto).not.toMatch(/R\$ 25,00/);
  });

  // Regressão: trocar para "Valor de cada um" numa despesa nova travava a aba (efeito
  // lia e escrevia `partesDigitadas` em loop com um objeto `{}` sempre novo).
  it('trocar para "valor" numa despesa nova não trava e não preenche os campos', async () => {
    const fixture = TestBed.createComponent(DivisaoCompartilhada);
    fixture.componentInstance.pedido.set({ divisao: 'valor', amigos: ['a1'], partes: {} });
    await fixture.whenStable();
    expect((fixture.componentInstance as any).partesDigitadas()).toEqual({});
  });

  it('na edição, preenche os campos com as partes já salvas', async () => {
    const fixture = TestBed.createComponent(DivisaoCompartilhada);
    fixture.componentInstance.pedido.set({
      divisao: 'valor',
      amigos: ['a1'],
      partes: { a1: '25.00' },
    });
    await fixture.whenStable();
    expect((fixture.componentInstance as any).partesDigitadas()).toEqual({ a1: '25,00' });
  });
});
