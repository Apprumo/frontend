import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { PaginaEntrar } from './pagina-entrar';

describe('PaginaEntrar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaEntrar],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  it('mostra o título Entrar', async () => {
    const fixture = TestBed.createComponent(PaginaEntrar);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Entrar');
  });
});
