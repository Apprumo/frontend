export type NivelSenha = 'vazia' | 'fraca' | 'boa' | 'forte';

export const ROTULO_NIVEL_SENHA: Record<Exclude<NivelSenha, 'vazia'>, string> = {
  fraca: 'fraca',
  boa: 'boa',
  forte: 'forte',
};

export const MENSAGEM_SENHA_FRACA = 'Use uma senha boa ou forte.';

export function pontuacaoSenha(senha: string): number {
  if (!senha) {
    return 0;
  }
  let pontos = 0;
  if (senha.length >= 8) {
    pontos += 1;
  }
  if (senha.length >= 12) {
    pontos += 1;
  }
  if (/[a-zà-ÿ]/.test(senha)) {
    pontos += 1;
  }
  if (/[A-ZÀ-Ý]/.test(senha)) {
    pontos += 1;
  }
  if (/\d/.test(senha)) {
    pontos += 1;
  }
  if (/[^A-Za-zÀ-ÿ0-9]/.test(senha)) {
    pontos += 1;
  }
  return pontos;
}

export function nivelSenha(senha: string): NivelSenha {
  if (!senha) {
    return 'vazia';
  }
  const pontos = pontuacaoSenha(senha);
  if (pontos <= 2) {
    return 'fraca';
  }
  if (pontos <= 4) {
    return 'boa';
  }
  return 'forte';
}

export function senhaAceita(senha: string): boolean {
  const nivel = nivelSenha(senha);
  return nivel === 'boa' || nivel === 'forte';
}
