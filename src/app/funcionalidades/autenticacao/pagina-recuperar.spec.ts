import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaRecuperar } from './pagina-recuperar';

describe('PaginaRecuperar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaRecuperar],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'recuperar/enviado', component: PaginaRecuperar }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('mostra o formulário de recuperação', async () => {
    const fixture = TestBed.createComponent(PaginaRecuperar);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Recuperar senha');
    const entrar = [...fixture.nativeElement.querySelectorAll('a')].find((el: HTMLAnchorElement) =>
      el.textContent?.includes('Entrar'),
    );
    expect(entrar?.getAttribute('href')).toBe('/entrar');
  });

  it('envia o e-mail e vai para a tela de link enviado', async () => {
    const fixture = TestBed.createComponent(PaginaRecuperar);
    const http = TestBed.inject(HttpTestingController);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await fixture.whenStable();

    fixture.componentInstance.modelo.set({ email: 'ana@example.com' });
    await fixture.whenStable();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    const requisicao = http.expectOne(`${ambiente.apiUrl}/auth/recuperacao/`);
    expect(requisicao.request.body).toEqual({ email: 'ana@example.com' });
    requisicao.flush(null, { status: 204, statusText: 'No Content' });
    await fixture.whenStable();

    expect(navegar).toHaveBeenCalledWith(['/recuperar/enviado']);
    http.verify();
  });
});
