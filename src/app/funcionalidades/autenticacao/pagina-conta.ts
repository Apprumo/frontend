import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, maxLength, required } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideUser } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { firstValueFrom } from 'rxjs';

import { ServicoAutenticacao } from './autenticacao.service';
import { mensagemDaApi } from './mensagem-api';
import { IndicadorCarregamento } from '../../compartilhado/indicador-carregamento';
import { AlertaErro } from '../../compartilhado/alerta-erro';

/** J30 — nome, e-mail e foto da conta. PATCH manda só o que mudou. */
@Component({
  selector: 'app-pagina-conta',
  imports: [AlertaErro, FormRoot, FormField, NgIcon, HlmButtonImports, HlmFieldImports, HlmInputImports, IndicadorCarregamento],
  providers: [provideIcons({ lucideUser })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagina-conta.html',
})
export class PaginaConta {
  private readonly api = inject(ServicoAutenticacao);

  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly sucesso = signal<string | null>(null);

  /** Foto salva no servidor (ou `null`). */
  protected readonly fotoSalva = signal<string | null>(null);
  /** Prévia local do arquivo escolhido, antes de salvar. */
  protected readonly previaFoto = signal<string | null>(null);
  private fotoArquivo: File | null = null;
  protected readonly fotoRemovida = signal(false);

  /** O que o avatar mostra agora: a prévia, nada (removida) ou a foto salva. */
  protected readonly fotoExibida = computed(
    () => this.previaFoto() ?? (this.fotoRemovida() ? null : this.fotoSalva()),
  );

  readonly modelo = signal({ nome: '', email: '' });
  protected readonly iniciais = computed(() =>
    this.modelo()
      .nome.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0]?.toUpperCase() ?? '')
      .join(''),
  );

  readonly form = form(
    this.modelo,
    (caminho) => {
      required(caminho.nome, { message: 'Informe o nome.' });
      maxLength(caminho.nome, 150, { message: 'Use até 150 caracteres.' });
      required(caminho.email, { message: 'Informe o e-mail.' });
      email(caminho.email, { message: 'Digite um e-mail válido.' });
    },
    {
      submission: {
        action: async () => {
          this.erro.set(null);
          this.sucesso.set(null);
          if (this.form().invalid()) {
            return;
          }
          const { nome, email } = this.modelo();
          try {
            const atualizado = await firstValueFrom(
              this.api.editarUsuario({
                nome,
                email,
                foto: this.fotoArquivo ?? undefined,
                remover_foto: this.fotoRemovida(),
              }),
            );
            this.modelo.update((m) => ({ ...m, nome: atualizado.nome, email: atualizado.email }));
            this.fotoSalva.set(atualizado.foto);
            this.limparEscolhaDeFoto();
            this.sucesso.set('Dados da conta salvos.');
          } catch (erro) {
            this.erro.set(mensagemDaApi(erro, 'Não foi possível salvar os dados.'));
          }
        },
      },
    },
  );

  constructor() {
    this.api.consultarUsuario().subscribe({
      next: (usuario) => {
        this.modelo.set({ nome: usuario.nome, email: usuario.email });
        this.fotoSalva.set(usuario.foto);
        this.carregando.set(false);
      },
      error: (erro) => {
        this.erro.set(mensagemDaApi(erro, 'Não foi possível carregar os dados da conta.'));
        this.carregando.set(false);
      },
    });
  }

  protected escolherFoto(arquivos: FileList | null): void {
    const arquivo = arquivos?.[0];
    if (!arquivo) {
      return;
    }
    if (this.previaFoto()) {
      URL.revokeObjectURL(this.previaFoto()!);
    }
    this.fotoArquivo = arquivo;
    this.fotoRemovida.set(false);
    this.previaFoto.set(URL.createObjectURL(arquivo));
  }

  protected removerFoto(): void {
    if (this.previaFoto()) {
      URL.revokeObjectURL(this.previaFoto()!);
    }
    this.fotoArquivo = null;
    this.previaFoto.set(null);
    this.fotoRemovida.set(true);
  }

  private limparEscolhaDeFoto(): void {
    if (this.previaFoto()) {
      URL.revokeObjectURL(this.previaFoto()!);
    }
    this.fotoArquivo = null;
    this.previaFoto.set(null);
    this.fotoRemovida.set(false);
  }
}
