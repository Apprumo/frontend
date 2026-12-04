import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { coresDoGrafico, GraficoFatias } from './grafico-fatias';

const FATIAS = [
  { chave: 'a', nome: 'Ações', valor: '600.00', percentual: '60.00' },
  { chave: 'b', nome: 'Tesouro', valor: '400.00', percentual: '40.00' },
];

describe('GraficoFatias', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GraficoFatias],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  it('desenha uma fatia por item na rosca e mostra a legenda', async () => {
    const fixture = TestBed.createComponent(GraficoFatias);
    fixture.componentRef.setInput('fatias', FATIAS);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('path').length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('60.00%');
  });

  it('na tabela não desenha círculo e respeita esconder valores', async () => {
    const fixture = TestBed.createComponent(GraficoFatias);
    fixture.componentRef.setInput('fatias', FATIAS);
    fixture.componentRef.setInput('tipo', 'tabela');
    fixture.componentRef.setInput('mostrarValores', false);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('svg')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('R$');
  });

  it('usa as cores escolhidas ou cai nas do tema', () => {
    expect(coresDoGrafico('personalizadas', ['#112233'])).toEqual(['#112233']);
    expect(coresDoGrafico('personalizadas', [])[0]).toContain('--apprumo-grafico-1');
  });
});
