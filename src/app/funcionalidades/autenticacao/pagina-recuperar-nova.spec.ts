import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { convertToParamMap, ActivatedRoute, provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaRecuperarNova } from './pagina-recuperar-nova';

function configurar(token: string | null) {
  return TestBed.configureTestingModule({
    imports: [PaginaRecuperarNova],
    providers: [
      provideZonelessChangeDetection(),
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: {
            queryParamMap: convertToParamMap(token ? { token } : {}),
            fragment: null,
          },
        },
      },
    ],
  }).compileComponents();
}

describe('PaginaRecuperarNova', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });
  it('sem token na URL, pede um novo link', async () => {
    await configurar(null);
    const fixture = TestBed.createComponent(PaginaRecuperarNova);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Este link de redefinição é inválido ou expirou.');
    expect(fixture.nativeElement.querySelector('#senha')).toBeNull();
  });

  it('com token, mostra senha e confirmação e envia nova_senha', async () => {
    await configurar('uid.token');
    const http = TestBed.inject(HttpTestingController);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(PaginaRecuperarNova);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('#senha')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('#confirmacao')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('#token')).toBeNull();
    expect(navegar).toHaveBeenCalledWith(
      [],
      expect.objectContaining({ queryParams: {}, fragment: '', replaceUrl: true }),
    );

    fixture.componentInstance.modelo.set({ senha: 'Senha1!a', confirmacao: 'Senha1!a' });
    await fixture.whenStable();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    const requisicao = http.expectOne(`${ambiente.apiUrl}/auth/recuperacao/confirmar/`);
    expect(requisicao.request.body).toEqual({ token: 'uid.token', nova_senha: 'Senha1!a' });
    expect(requisicao.request.body).not.toHaveProperty('confirmacao');
    requisicao.flush({ mensagem: 'Senha redefinida com sucesso.' }, { status: 200, statusText: 'OK' });
    await fixture.whenStable();

    expect(navegar).toHaveBeenCalledWith(['/entrar']);
    http.verify();
  });
});
