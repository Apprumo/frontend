import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';

import { ServicoAutenticacao } from './autenticacao.service';
import { BloquearCola } from './bloquear-cola';
import { IndicadorForcaSenha } from './indicador-forca-senha';
import { LayoutAutenticacao } from './layout-autenticacao';
import { mensagemDaApi } from './mensagem-api';
import { aplicarSenhaComConfirmacao } from './senha-formulario';
import { extrairTokenRedefinicao } from './token-url';
import { AlertaErro } from '../../compartilhado/alerta-erro';

@Component({
  selector: 'app-pagina-recuperar-nova',
  imports: [AlertaErro,
    FormRoot,
    FormField,
    RouterLink,
    HlmFieldImports,
    HlmInputImports,
    HlmButtonImports,
    LayoutAutenticacao,
    BloquearCola,
    IndicadorForcaSenha,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-recuperar-nova.html',
})
export class PaginaRecuperarNova {
  private readonly api = inject(ServicoAutenticacao);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);

  protected readonly token = extrairTokenRedefinicao(this.rota.snapshot);
  protected readonly erroEnvio = signal<string | null>(null);

  readonly modelo = signal({
    senha: '',
    confirmacao: '',
  });

  constructor() {
    this.tirarTokenDaBarra();
  }

  private tirarTokenDaBarra(): void {
    if (!this.token) {
      return;
    }
    void this.router.navigate([], {
      relativeTo: this.rota,
      queryParams: {},
          fragment: '',
          replaceUrl: true,
    });
  }

  readonly form = form(
    this.modelo,
    (caminho) => aplicarSenhaComConfirmacao(caminho),
    {
      submission: {
        action: async () => {
          this.erroEnvio.set(null);
          if (!this.token) {
            this.erroEnvio.set('Este link de redefinição é inválido ou expirou.');
            return;
          }
          if (this.form().invalid()) {
            return;
          }
          try {
            await firstValueFrom(this.api.confirmarRecuperacao(this.token, this.modelo().senha));
            await this.router.navigate(['/entrar']);
          } catch (erro) {
            this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível definir a nova senha.'));
          }
        },
      },
    },
  );
}
