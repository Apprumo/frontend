import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { PaginaRecuperarEnviado } from './pagina-recuperar-enviado';

describe('PaginaRecuperarEnviado', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaRecuperarEnviado],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
  });

  it('informa que o link de redefinição vai para o e-mail', async () => {
    const fixture = TestBed.createComponent(PaginaRecuperarEnviado);
    await fixture.whenStable();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Verifique seu e-mail');
    expect(texto).toContain('link para redefinir a senha');
  });
});
