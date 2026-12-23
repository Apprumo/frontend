import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';

import { ServicoAuth } from '../../nucleo/servico-auth';
import { ServicoAutenticacao } from './autenticacao.service';
import { BloquearCola } from './bloquear-cola';
import { IndicadorForcaSenha } from './indicador-forca-senha';
import { LayoutAutenticacao } from './layout-autenticacao';
import { mensagemDaApi } from './mensagem-api';
import { aplicarSenhaComConfirmacao } from './senha-formulario';
import { AlertaErro } from '../../compartilhado/alerta-erro';

@Component({
  selector: 'app-pagina-cadastro',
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
  templateUrl: './pagina-cadastro.html',
})
export class PaginaCadastro {
  private readonly api = inject(ServicoAutenticacao);
  private readonly sessao = inject(ServicoAuth);
  private readonly router = inject(Router);

  protected readonly erroEnvio = signal<string | null>(null);

  protected readonly modelo = signal({
    nome: '',
    email: '',
    senha: '',
    confirmacao: '',
  });

  readonly form = form(
    this.modelo,
    (caminho) => {
      required(caminho.nome, { message: 'Informe o nome.' });
      required(caminho.email, { message: 'Informe o e-mail.' });
      email(caminho.email, { message: 'Digite um e-mail válido.' });
      aplicarSenhaComConfirmacao(caminho);
    },
    {
      submission: {
        action: async () => {
          this.erroEnvio.set(null);
          if (this.form().invalid()) {
            return;
          }
          try {
            const { nome, email, senha } = this.modelo();
            const resposta = await firstValueFrom(this.api.cadastrar({ nome, email, senha }));
            this.sessao.guardarSessao(resposta.access, resposta.refresh);
            await this.router.navigate(['/inicio']);
          } catch (erro) {
            this.erroEnvio.set(mensagemDaApi(erro, 'Não foi possível criar a conta.'));
          }
        },
      },
    },
  );
}
