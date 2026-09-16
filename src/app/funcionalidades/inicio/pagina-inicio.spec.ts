import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { PaginaInicio } from './pagina-inicio';

describe('PaginaInicio', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaInicio],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  it('mostra o placeholder sem números inventados', async () => {
    const fixture = TestBed.createComponent(PaginaInicio);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Em breve: despesas e saldo.');
    expect(fixture.nativeElement.querySelectorAll('.aspect-video').length).toBe(3);
  });
});
