import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { ServicoAuth } from './servico-auth';

describe('ServicoAuth', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('guarda a sessão no localStorage para sobreviver a fechar e reabrir o app', () => {
    TestBed.inject(ServicoAuth).guardarSessao('acesso-1', 'refresh-1');

    expect(localStorage.getItem('apprumo.token-acesso')).toBe('acesso-1');
    expect(localStorage.getItem('apprumo.token-refresh')).toBe('refresh-1');
    expect(sessionStorage.getItem('apprumo.token-acesso')).toBeNull();
  });

  it('recupera a sessão salva ao abrir o app de novo', () => {
    localStorage.setItem('apprumo.token-acesso', 'acesso-salvo');
    localStorage.setItem('apprumo.token-refresh', 'refresh-salvo');

    const auth = TestBed.inject(ServicoAuth);

    expect(auth.autenticado()).toBe(true);
    expect(auth.tokenRefresh()).toBe('refresh-salvo');
  });

  it('sair limpa os tokens do localStorage e do sessionStorage antigo', () => {
    sessionStorage.setItem('apprumo.token-refresh', 'refresh-antigo');
    const auth = TestBed.inject(ServicoAuth);
    auth.guardarSessao('acesso-1', 'refresh-1');

    auth.sair();

    expect(localStorage.getItem('apprumo.token-acesso')).toBeNull();
    expect(localStorage.getItem('apprumo.token-refresh')).toBeNull();
    expect(sessionStorage.getItem('apprumo.token-refresh')).toBeNull();
    expect(auth.autenticado()).toBe(false);
  });
});
