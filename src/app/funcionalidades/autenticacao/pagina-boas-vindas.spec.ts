import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PaginaBoasVindas } from './pagina-boas-vindas';

describe('PaginaBoasVindas', () => {
  it('leva para entrar e para criar conta', async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaBoasVindas],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(PaginaBoasVindas);
    await fixture.whenStable();
    const links = [...fixture.nativeElement.querySelectorAll('a')].map((a: HTMLAnchorElement) =>
      a.getAttribute('href'),
    );
    expect(links).toContain('/entrar');
    expect(links).toContain('/cadastro');
    expect(links).toContain('/recuperar');
  });
});
