import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { Component } from '@angular/core';
import { vi } from 'vitest';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaEntrar } from './pagina-entrar';

@Component({ template: '' })
class PaginaVazia {}

describe('PaginaEntrar', () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PaginaEntrar],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'inicio', component: PaginaVazia }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('mostra o título Entrar e o link de recuperar senha', async () => {
    const fixture = TestBed.createComponent(PaginaEntrar);
    await fixture.whenStable();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Entrar');
    expect(texto).toContain('Esqueci a senha');
    const recuperar = [...fixture.nativeElement.querySelectorAll('a')].find((el: HTMLAnchorElement) =>
      el.textContent?.includes('Esqueci a senha'),
    );
    expect(recuperar?.getAttribute('href')).toBe('/recuperar');
  });

  it('envia e-mail e senha curta para o login e vai para /inicio', async () => {
    const fixture = TestBed.createComponent(PaginaEntrar);
    const http = TestBed.inject(HttpTestingController);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await fixture.whenStable();

    fixture.componentInstance.modelo.set({ email: 'ana@example.com', senha: 'curta' });
    await fixture.whenStable();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    const requisicao = http.expectOne(`${ambiente.apiUrl}/auth/login/`);
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({ email: 'ana@example.com', senha: 'curta' });
    requisicao.flush({ access: 'acesso', refresh: 'refresh' });
    await fixture.whenStable();

    expect(navegar).toHaveBeenCalledWith(['/inicio']);
    http.verify();
  });

  it('mostra a mensagem genérica de credencial inválida', async () => {
    const fixture = TestBed.createComponent(PaginaEntrar);
    const http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();

    fixture.componentInstance.modelo.set({ email: 'ana@example.com', senha: 'errada' });
    await fixture.whenStable();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    http.expectOne(`${ambiente.apiUrl}/auth/login/`).flush(
      { detail: 'E-mail ou senha inválidos.' },
      { status: 401, statusText: 'Unauthorized' },
    );
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('E-mail ou senha inválidos.');
    http.verify();
  });
});
