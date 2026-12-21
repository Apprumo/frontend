import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { finalize, of } from 'rxjs';

import { ambiente } from '../../nucleo/ambiente';
import { ServicoAuth } from '../../nucleo/servico-auth';

export type PedidoCadastro = {
  nome: string;
  email: string;
  senha: string;
};

export type PedidoLogin = {
  email: string;
  senha: string;
};

export type RespostaTokens = {
  access: string;
  refresh: string;
};

export type RespostaCadastro = {
  id: string;
  nome: string;
  email: string;
  access: string;
  refresh: string;
};

export type RespostaUsuario = {
  id: string;
  nome: string;
  email: string;
  foto: string | null;
  criado_em: string;
};

/** Multipart: `foto` manda o arquivo; `remover_foto` tira a atual (ignorado se `foto` vier). */
export type PedidoEditarUsuario = {
  nome?: string;
  email?: string;
  foto?: File;
  remover_foto?: boolean;
};

@Injectable({ providedIn: 'root' })
export class ServicoAutenticacao {
  private readonly http = inject(HttpClient);
  private readonly sessao = inject(ServicoAuth);

  cadastrar(pedido: PedidoCadastro) {
    return this.http.post<RespostaCadastro>(`${ambiente.apiUrl}/auth/cadastro/`, pedido);
  }

  entrar(pedido: PedidoLogin) {
    return this.http.post<RespostaTokens>(`${ambiente.apiUrl}/auth/login/`, pedido);
  }

  solicitarRecuperacao(email: string) {
    return this.http.post<void>(`${ambiente.apiUrl}/auth/recuperacao/`, { email });
  }

  confirmarRecuperacao(token: string, novaSenha: string) {
    return this.http.post<void>(`${ambiente.apiUrl}/auth/recuperacao/confirmar/`, {
      token,
      nova_senha: novaSenha,
    });
  }

  consultarUsuario() {
    return this.http.get<RespostaUsuario>(`${ambiente.apiUrl}/auth/usuario/`);
  }

  editarUsuario(pedido: PedidoEditarUsuario) {
    const corpo = new FormData();
    if (pedido.nome !== undefined) {
      corpo.set('nome', pedido.nome);
    }
    if (pedido.email !== undefined) {
      corpo.set('email', pedido.email);
    }
    if (pedido.foto) {
      corpo.set('foto', pedido.foto);
    } else if (pedido.remover_foto) {
      corpo.set('remover_foto', 'true');
    }
    return this.http.patch<RespostaUsuario>(`${ambiente.apiUrl}/auth/usuario/`, corpo);
  }

  sair() {
    const refresh = this.sessao.tokenRefresh();
    const pedido = refresh
      ? this.http.post<void>(`${ambiente.apiUrl}/auth/sair/`, { refresh })
      : of(undefined);
    return pedido.pipe(finalize(() => this.sessao.sair()));
  }
}
