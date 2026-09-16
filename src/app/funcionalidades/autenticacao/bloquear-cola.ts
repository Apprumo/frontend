import { Directive } from '@angular/core';

@Directive({
  selector: 'input[bloquearCola]',
  host: {
    '(paste)': 'bloquear($event)',
    '(copy)': 'bloquear($event)',
    '(cut)': 'bloquear($event)',
    '(drop)': 'bloquear($event)',
  },
})
export class BloquearCola {
  bloquear(evento: Event): void {
    evento.preventDefault();
  }
}
