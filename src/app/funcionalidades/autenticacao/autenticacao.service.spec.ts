import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ambiente } from '../../nucleo/ambiente';
import { ServicoAuth } from '../../nucleo/servico-auth';
import { ServicoAutenticacao } from './autenticacao.service';

describe('ServicoAutenticacao', () => {
  let servico: ServicoAutenticacao;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    });
    servico = TestBed.inject(ServicoAutenticacao);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('envia nome, e-mail e senha para o cadastro, sem usuario_id', () => {
    servico.cadastrar({ nome: 'Ana', email: 'ana@example.com', senha: 'senha1234' }).subscribe();

    const requisicao = http.expectOne(`${ambiente.apiUrl}/auth/cadastro/`);
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      nome: 'Ana',
      email: 'ana@example.com',
      senha: 'senha1234',
    });
    expect(requisicao.request.body).not.toHaveProperty('usuario_id');
    requisicao.flush({
      id: '1',
      nome: 'Ana',
      email: 'ana@example.com',
      access: 'token-acesso',
      refresh: 'token-refresh',
    });
  });

  it('envia e-mail e senha para o login, sem usuario_id', () => {
    servico.entrar({ email: 'ana@example.com', senha: 'curta' }).subscribe();

    const requisicao = http.expectOne(`${ambiente.apiUrl}/auth/login/`);
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({ email: 'ana@example.com', senha: 'curta' });
    expect(requisicao.request.body).not.toHaveProperty('usuario_id');
    requisicao.flush({ access: 'a', refresh: 'r' });
  });

  it('pede recuperacao so com o e-mail', () => {
    servico.solicitarRecuperacao('ana@example.com').subscribe();

    const requisicao = http.expectOne(`${ambiente.apiUrl}/auth/recuperacao/`);
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({ email: 'ana@example.com' });
    requisicao.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('confirma recuperacao com token e nova_senha', () => {
    servico.confirmarRecuperacao('uid.token', 'senha1234').subscribe();

    const requisicao = http.expectOne(`${ambiente.apiUrl}/auth/recuperacao/confirmar/`);
    expect(requisicao.request.body).toEqual({ token: 'uid.token', nova_senha: 'senha1234' });
    requisicao.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('consulta o usuario autenticado', () => {
    servico.consultarUsuario().subscribe();

    const requisicao = http.expectOne(`${ambiente.apiUrl}/auth/usuario/`);
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush({
      id: '1',
      nome: 'Ana',
      email: 'ana@example.com',
      criado_em: '2026-01-01T00:00:00Z',
    });
  });

  it('envia o refresh ao sair e limpa a sessao', () => {
    const sessao = TestBed.inject(ServicoAuth);
    sessao.guardarSessao('acesso', 'refresh-salvo');
    servico.sair().subscribe();

    const requisicao = http.expectOne(`${ambiente.apiUrl}/auth/sair/`);
    expect(requisicao.request.body).toEqual({ refresh: 'refresh-salvo' });
    requisicao.flush(null, { status: 204, statusText: 'No Content' });
    expect(sessao.autenticado()).toBe(false);
  });
});
