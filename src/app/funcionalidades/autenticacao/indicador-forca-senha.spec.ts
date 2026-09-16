import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { IndicadorForcaSenha } from './indicador-forca-senha';

describe('IndicadorForcaSenha', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IndicadorForcaSenha],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  it('mostra o nível boa sem listar regras fixas', async () => {
    const fixture = TestBed.createComponent(IndicadorForcaSenha);
    fixture.componentRef.setInput('senha', 'senha123');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Senha boa');
    expect(fixture.nativeElement.querySelector('[role="meter"]')).toBeTruthy();
  });

  it('mostra senha forte', async () => {
    const fixture = TestBed.createComponent(IndicadorForcaSenha);
    fixture.componentRef.setInput('senha', 'Senha1!ab');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Senha forte');
  });
});
