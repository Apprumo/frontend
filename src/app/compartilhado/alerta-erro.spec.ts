import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AlertaErro } from './alerta-erro';

describe('AlertaErro', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertaErro],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  it('mostra a mensagem recebida com papel de alerta', async () => {
    const fixture = TestBed.createComponent(AlertaErro);
    fixture.componentRef.setInput('mensagem', 'E-mail já cadastrado.');
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('E-mail já cadastrado.');
    expect(host.querySelector('[role="alert"]')).not.toBeNull();
  });
});
