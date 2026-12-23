import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';

import { ServicoAutenticacao } from './autenticacao.service';
import { LayoutAutenticacao } from './layout-autenticacao';
import { mensagemDaApi } from './mensagem-api';
import { AlertaErro } from '../../compartilhado/alerta-erro';

@Component({
  selector: 'app-pagina-recuperar',
  imports: [AlertaErro,
    FormRoot,
    FormField,
    RouterLink,
    HlmFieldImports,
    HlmInputImports,
    HlmButtonImports,
    LayoutAutenticacao,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-recuperar.html',
})
export class PaginaRecuperar {
  private readonly api = inject(ServicoAutenticacao);
  private readonly router = inject(Router);

  protected readonly erroEnvio = signal<string | null>(null);

  readonly modelo = signal({
    email: '',
  });

  readonly form = form(
    this.modelo,
    (caminho) => {
      required(caminho.email, { message: 'Informe o e-mail.' });
      email(caminho.email, { message: 'Digite um e-mail válido.' });
    },
    {
      submission: {
        action: async () => {
          this.erroEnvio.set(null);
          if (this.form().invalid()) {
            return;
          }
          try {
            await firstValueFrom(this.api.solicitarRecuperacao(this.modelo().email));
            await this.router.navigate(['/recuperar/enviado']);
          } catch (erro) {
            this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível solicitar a recuperação.'));
          }
        },
      },
    },
  );
}
