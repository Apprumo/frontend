import { required, validate, type SchemaPath } from '@angular/forms/signals';

import { MENSAGEM_SENHA_FRACA, senhaAceita } from './regras-senha';

export function aplicarSenhaComConfirmacao(caminho: {
  senha: SchemaPath<string>;
  confirmacao: SchemaPath<string>;
}): void {
  required(caminho.senha, { message: 'Informe a senha.' });
  validate(caminho.senha, ({ value }) => {
    const senha = value() ?? '';
    if (!senha || senhaAceita(senha)) {
      return undefined;
    }
    return { kind: 'forca', message: MENSAGEM_SENHA_FRACA };
  });
  required(caminho.confirmacao, { message: 'Confirme a senha.' });
  validate(caminho.confirmacao, ({ value, valueOf }) => {
    if ((value() ?? '') !== valueOf(caminho.senha)) {
      return { kind: 'confirmacao', message: 'As senhas não coincidem.' };
    }
    return undefined;
  });
}
