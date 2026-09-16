import { TestBed } from '@angular/core/testing';
import { Component, provideZonelessChangeDetection } from '@angular/core';

import { BloquearCola } from './bloquear-cola';

@Component({
  imports: [BloquearCola],
  template: '<input bloquearCola />',
})
class HospedeBloquearCola {}

describe('BloquearCola', () => {
  it('impede colar no campo', async () => {
    await TestBed.configureTestingModule({
      imports: [HospedeBloquearCola],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    const fixture = TestBed.createComponent(HospedeBloquearCola);
    await fixture.whenStable();
    const campo = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const evento = new Event('paste', { bubbles: true, cancelable: true });
    campo.dispatchEvent(evento);
    expect(evento.defaultPrevented).toBe(true);
  });
});
