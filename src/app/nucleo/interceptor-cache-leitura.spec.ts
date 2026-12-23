import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from './ambiente';
import { interceptorCacheLeitura, limparCacheLeitura } from './interceptor-cache-leitura';
import { interceptorJwt } from './interceptor-jwt';
import { ServicoAuth } from './servico-auth';

const URL = 'https://api.exemplo.com/despesas/?mes=2099-05';

describe('interceptorCacheLeitura', () => {
  beforeEach(() => {
    limparCacheLeitura();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withInterceptors([interceptorCacheLeitura])),
        provideHttpClientTesting(),
      ],
    });
  });

  afterEach(() => {
    limparCacheLeitura();
  });

  it('busca normalmente na primeira vez (sem cache ainda)', () => {
    const http = TestBed.inject(HttpClient);
    const mock = TestBed.inject(HttpTestingController);

    let valor: unknown;
    http.get(URL).subscribe((resposta) => (valor = resposta));

    mock.expectOne(URL).flush({ ok: true });

    expect(valor).toEqual({ ok: true });
    mock.verify();
  });

  it('ao pedir de novo o mesmo GET, devolve o cache na hora, sem nova requisição', () => {
    const http = TestBed.inject(HttpClient);
    const mock = TestBed.inject(HttpTestingController);

    http.get(URL).subscribe();
    mock.expectOne(URL).flush({ ok: true });

    let segunda: unknown;
    http.get(URL).subscribe((resposta) => (segunda = resposta));

    // Se tivesse feito uma segunda requisição, isto falharia (mais de uma
    // pendente); como está em cache, não há nada pendente pra essa URL.
    mock.expectNone(URL);
    expect(segunda).toEqual({ ok: true });
    mock.verify();
  });

  it('pedidos simultâneos para a mesma URL dividem uma única requisição em andamento', () => {
    const http = TestBed.inject(HttpClient);
    const mock = TestBed.inject(HttpTestingController);

    let primeira: unknown;
    let segunda: unknown;
    http.get(URL).subscribe((r) => (primeira = r));
    http.get(URL).subscribe((r) => (segunda = r));

    mock.expectOne(URL).flush({ ok: true });

    expect(primeira).toEqual({ ok: true });
    expect(segunda).toEqual({ ok: true });
    mock.verify();
  });

  it('uma escrita (POST/PATCH/DELETE) invalida o cache: o próximo GET busca de novo', () => {
    const http = TestBed.inject(HttpClient);
    const mock = TestBed.inject(HttpTestingController);

    http.get(URL).subscribe();
    mock.expectOne(URL).flush({ ok: true, versao: 1 });

    http.post('https://api.exemplo.com/despesas/1/pagar/', {}).subscribe();
    mock.expectOne('https://api.exemplo.com/despesas/1/pagar/').flush({ mensagem: 'ok' });

    let depois: unknown;
    http.get(URL).subscribe((r) => (depois = r));
    mock.expectOne(URL).flush({ ok: true, versao: 2 });

    expect(depois).toEqual({ ok: true, versao: 2 });
    mock.verify();
  });

  it('uma requisição malsucedida não fica em cache como sucesso: a próxima tentativa busca de novo', () => {
    const http = TestBed.inject(HttpClient);
    const mock = TestBed.inject(HttpTestingController);

    let primeiroErro: unknown;
    http.get(URL).subscribe({ error: (erro) => (primeiroErro = erro) });
    mock.expectOne(URL).flush('falhou', { status: 500, statusText: 'Erro interno' });
    expect(primeiroErro).toBeTruthy();

    let segundaTentativa: unknown;
    http.get(URL).subscribe((r) => (segundaTentativa = r));
    mock.expectOne(URL).flush({ ok: true });

    expect(segundaTentativa).toEqual({ ok: true });
    mock.verify();
  });

  it('não repete o request com token vencido ao renovar via interceptorJwt (ordem real da app)', () => {
    localStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        // mesma ordem de app.config.ts: jwt por fora, cache por dentro.
        provideHttpClient(withInterceptors([interceptorJwt, interceptorCacheLeitura])),
        provideHttpClientTesting(),
      ],
    });
    limparCacheLeitura();

    const http = TestBed.inject(HttpClient);
    const mock = TestBed.inject(HttpTestingController);
    const sessao = TestBed.inject(ServicoAuth);
    sessao.guardarSessao('acesso-velho', 'refresh-token');

    let resultado: unknown;
    http.get(`${ambiente.apiUrl}/painel/`).subscribe((r) => (resultado = r));

    // Primeira tentativa, com o token velho: a API devolve 401.
    const primeira = mock.expectOne(`${ambiente.apiUrl}/painel/`);
    expect(primeira.request.headers.get('Authorization')).toBe('Bearer acesso-velho');
    primeira.flush(null, { status: 401, statusText: 'Unauthorized' });

    // interceptorJwt renova o token.
    mock.expectOne(`${ambiente.apiUrl}/auth/refresh/`).flush({
      access: 'acesso-novo',
      refresh: 'refresh-novo',
    });

    // A repetição tem que ir com o token NOVO, não ficar presa ao pedido
    // antigo (que é exatamente o que o cache por URL, sem cuidado, causaria).
    const repetida = mock.expectOne(`${ambiente.apiUrl}/painel/`);
    expect(repetida.request.headers.get('Authorization')).toBe('Bearer acesso-novo');
    repetida.flush({ mensagem: 'ok' });

    expect(resultado).toEqual({ mensagem: 'ok' });
    mock.verify();
    localStorage.clear();
  });
});
