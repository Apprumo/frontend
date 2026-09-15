import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';

import { PaginaEntrar } from './pagina-entrar';

describe('PaginaEntrar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaEntrar],
      providers: [provideZonelessChangeDetection(), provideNoopAnimations()],
    }).compileComponents();
  });

  it('mostra o título Entrar', async () => {
    const fixture = TestBed.createComponent(PaginaEntrar);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Entrar');
  });
});
