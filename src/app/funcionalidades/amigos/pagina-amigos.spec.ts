import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaAmigos } from './pagina-amigos';

const API = ambiente.apiUrl;

const LISTA = {
  mensagem: 'ok',
  resumo: { te_devem: '50.00', voce_deve: '0.00', aguardando: '0.00', para_responder: 1 },
  amigos: [
    { id: 'a1', nome: 'Bia Souza', email: 'bia@x.com', te_deve: '50.00', voce_deve: '0.00', aguardando: '0.00' },
  ],
  convites_enviados: [],
  convites_recebidos: [{ id: 'c1', nome: 'Caio', email: 'caio@x.com', criado_em: '2099-01-01T00:00:00Z' }],
};

const PEDIDO = {
  id: 'p1',
  de: { nome: 'Bia Souza', email: 'bia@x.com' },
  despesa: { descricao: 'Mercado', data: '2099-05-10', valor: '100.00', forma_pagamento: 'a_vista', repeticao: 'variavel', numero_parcelas: null },
  divisao: 'igual',
  sua_parte: '50.00',
  percentual: null,
  categoria_sugerida: { id: 'cat1', nome: 'Casa' },
  lembrete_enviado_em: null,
};

describe('PaginaAmigos', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaAmigos],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function criar() {
    const fixture = TestBed.createComponent(PaginaAmigos);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API}/categorias/`).flush({ mensagem: 'ok', categorias: [{ id: 'cat1', nome: 'Casa', criado_em: '' }] });
    http.expectOne(`${API}/amigos/`).flush(LISTA);
    http.expectOne(`${API}/compartilhadas/recebidas/`).flush({ mensagem: 'ok', pedidos: [PEDIDO] });
    http.expectOne(`${API}/compartilhadas/enviadas/`).flush({ mensagem: 'ok', pedidos: [] });
    await fixture.whenStable();
    return { fixture, http };
  }

  function botao(fixture: { nativeElement: HTMLElement }, texto: string): HTMLButtonElement {
    return [...fixture.nativeElement.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(texto),
    ) as HTMLButtonElement;
  }

  it('mostra saldos vindos da API e o convite recebido', async () => {
    const { fixture } = await criar();
    const texto = (fixture.nativeElement.textContent as string).replace(/\s/g, ' ');
    expect(texto).toMatch(/R\$ 50,00/);
    expect(texto).toContain('Caio');
    expect(texto).toContain('Bia Souza');
  });

  it('reconhece com a categoria sugerida', async () => {
    const { fixture, http } = await criar();
    botao(fixture, 'Para você reconhecer').click();
    await fixture.whenStable();
    botao(fixture, 'Reconheço esta despesa').click();
    const pedido = http.expectOne(`${API}/compartilhadas/p1/reconhecer/`);
    expect(pedido.request.body).toEqual({ categoria: 'cat1' });
  });

  it('convite manda só o e-mail', async () => {
    const { fixture, http } = await criar();
    botao(fixture, 'Adicionar amigo').click();
    await fixture.whenStable();
    const campo = fixture.nativeElement.querySelector('input[type=email]') as HTMLInputElement;
    campo.value = 'dani@x.com';
    campo.dispatchEvent(new Event('input'));
    botao(fixture, 'Enviar convite').click();
    expect(http.expectOne(`${API}/amigos/convites/`).request.body).toEqual({ email: 'dani@x.com' });
  });
});
