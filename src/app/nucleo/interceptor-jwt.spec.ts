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
});
