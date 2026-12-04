/** Mês de referência como a API usa: `AAAA-MM`. Só calendário e formatação, nada de dinheiro. */

const FORMATO_MES = /^(\d{4})-(\d{2})$/;

function doisDigitos(valor: number): string {
  return String(valor).padStart(2, '0');
}

export function mesDe(data: Date): string {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}`;
}

export function mesAtual(): string {
  return mesDe(new Date());
}

export function hojeIso(): string {
  const hoje = new Date();
  return `${mesDe(hoje)}-${doisDigitos(hoje.getDate())}`;
}

export function mesValido(texto: string | null | undefined): texto is string {
  const partes = FORMATO_MES.exec(texto ?? '');
  if (!partes) {
    return false;
  }
  const ano = Number(partes[1]);
  const mes = Number(partes[2]);
  return ano >= 2000 && ano <= 2100 && mes >= 1 && mes <= 12;
}

export function somarMeses(mes: string, quantidade: number): string {
  const [ano, numero] = mes.split('-').map(Number);
  return mesDe(new Date(ano, numero - 1 + quantidade, 1));
}

/** `"2026-12"` → `"dezembro de 2026"`. */
export function nomeDoMes(mes: string): string {
  const [ano, numero] = mes.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(
    new Date(ano, numero - 1, 1),
  );
}

/** `"2026-12-05"` → `"05/12"`. */
export function diaEMes(data: string): string {
  const [, mes, dia] = data.split('-');
  return `${dia}/${mes}`;
}

/** `"2026-12"` → `"12/2026"`. */
export function mesCurto(mes: string): string {
  const [ano, numero] = mes.split('-');
  return `${numero}/${ano}`;
}
