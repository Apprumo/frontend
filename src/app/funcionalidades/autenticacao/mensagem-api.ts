import { HttpErrorResponse } from '@angular/common/http';

export function mensagemDaApi(erro: unknown, padrao: string): string {
  if (!(erro instanceof HttpErrorResponse)) {
    return padrao;
  }
  const corpo = erro.error as Record<string, unknown> | string | null;
  if (typeof corpo === 'string' && corpo.trim()) {
    return corpo;
  }
  if (corpo && typeof corpo === 'object') {
    if (typeof corpo['mensagem'] === 'string') {
      return corpo['mensagem'];
    }
    if (typeof corpo['detail'] === 'string') {
      return corpo['detail'];
    }
    const mensagens = Object.values(corpo)
      .flatMap((valor) => (Array.isArray(valor) ? valor : [valor]))
      .filter((valor): valor is string => typeof valor === 'string');
    if (mensagens.length > 0) {
      return mensagens.join(' ');
    }
  }
  return padrao;
}
