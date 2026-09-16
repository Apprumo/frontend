import { HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { ambiente } from './ambiente';
import { interceptorJwt } from './interceptor-jwt';
import { ServicoAuth } from './servico-auth';

describe('interceptorJwt', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(withInterceptors([interceptorJwt])),
        provideHttpClientTesting(),
      ],
    });
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('nao limpa a sessao em 401 do login', () => {
    const http = TestBed.inject(HttpClient);
    const mock = TestBed.inject(HttpTestingController);
    const sessao = TestBed.inject(ServicoAuth);
    sessao.guardarSessao('acesso', 'refresh');

    let status: number | undefined;
    http.post(`${ambiente.apiUrl}/auth/login/`, { email: 'a@a.com', senha: 'x' }).subscribe({
      error: (erro: HttpErrorResponse) => {
        status = erro.status;
      },
    });

    mock.expectOne(`${ambiente.apiUrl}/auth/login/`).flush(
      { detail: 'E-mail ou senha inválidos.' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(status).toBe(401);
    expect(sessao.autenticado()).toBe(true);
    mock.verify();
  });

  it('renova o access em 401 de rota autenticada', () => {
    const http = TestBed.inject(HttpClient);
    const mock = TestBed.inject(HttpTestingController);
    const sessao = TestBed.inject(ServicoAuth);
    sessao.guardarSessao('acesso-velho', 'refresh-token');

    let nome: string | undefined;
    http.get<{ nome: string }>(`${ambiente.apiUrl}/auth/usuario/`).subscribe({
      next: (usuario) => {
        nome = usuario.nome;
      },
    });

    mock.expectOne(`${ambiente.apiUrl}/auth/usuario/`).flush(null, {
      status: 401,
      statusText: 'Unauthorized',
    });

    const renovacao = mock.expectOne(`${ambiente.apiUrl}/auth/refresh/`);
    expect(renovacao.request.body).toEqual({ refresh: 'refresh-token' });
    renovacao.flush({ access: 'acesso-novo', refresh: 'refresh-novo' });

    const repetida = mock.expectOne(`${ambiente.apiUrl}/auth/usuario/`);
    expect(repetida.request.headers.get('Authorization')).toBe('Bearer acesso-novo');
    repetida.flush({ id: '1', nome: 'Ana', email: 'ana@example.com', criado_em: '2026-01-01' });

    expect(nome).toBe('Ana');
    expect(sessao.tokenAcesso()).toBe('acesso-novo');
    mock.verify();
  });
});
