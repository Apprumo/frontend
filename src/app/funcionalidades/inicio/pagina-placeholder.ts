import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

@Component({
  selector: 'app-pagina-placeholder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-1 flex-col gap-4 p-4">
      <h1 class="text-2xl apprumo-titulo">{{ titulo() }}</h1>
      <p class="text-muted-foreground text-sm">Em breve.</p>
    </div>
  `,
})
export class PaginaPlaceholder {
  private readonly rota = inject(ActivatedRoute);
  readonly titulo = toSignal(this.rota.data.pipe(map((dados) => (dados['titulo'] as string) ?? 'Em breve')), {
    initialValue: 'Em breve',
  });
}
