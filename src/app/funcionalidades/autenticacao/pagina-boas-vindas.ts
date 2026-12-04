import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';

/** Porta de entrada no celular: dois caminhos claros, entrar ou criar conta. */
@Component({
  selector: 'app-pagina-boas-vindas',
  imports: [RouterLink, HlmButtonImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="flex min-h-svh flex-col px-6 pt-[max(3rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div class="flex items-center gap-2 font-semibold">
        <span class="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg font-bold">A</span>
        Apprumo
      </div>
      <div class="flex flex-1 flex-col justify-center gap-4">
        <h1 class="text-3xl leading-tight font-bold text-balance">Seu dinheiro do mês, em ordem.</h1>
        <p class="text-muted-foreground text-balance">
          Lance despesas e rendas, veja o que já pagou e quanto sobra, no celular ou no computador.
        </p>
      </div>
      <div class="flex flex-col gap-3">
        <a hlmBtn size="lg" class="w-full" routerLink="/entrar">Entrar</a>
        <a hlmBtn size="lg" variant="outline" class="w-full" routerLink="/cadastro">Criar conta grátis</a>
        <a hlmBtn variant="link" class="w-full" routerLink="/recuperar">Esqueci a senha</a>
      </div>
    </main>
  `,
})
export class PaginaBoasVindas {}
