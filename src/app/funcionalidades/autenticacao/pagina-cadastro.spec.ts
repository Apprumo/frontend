import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { PaginaCadastro } from './pagina-cadastro';

describe('PaginaCadastro', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaCadastro],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('mostra o título e os campos de cadastro', async () => {
    const fixture = TestBed.createComponent(PaginaCadastro);
    await fixture.whenStable();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Criar conta');
    expect(texto).toContain('Nome');
    expect(texto).toContain('E-mail');
    expect(texto).toContain('Senha');
    expect(texto).toContain('Confirme a senha');
    expect(texto).toContain('Já tem conta?');
    const entrar = [...fixture.nativeElement.querySelectorAll('a')].find((el: HTMLAnchorElement) =>
      el.textContent?.includes('Entrar'),
    );
    expect(entrar?.getAttribute('href')).toBe('/entrar');
  });
});
