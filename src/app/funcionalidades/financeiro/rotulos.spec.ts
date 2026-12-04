import { PADRAO_VALOR, valorParaApi, valorParaCampo } from './rotulos';

describe('valor digitado', () => {
  it('vira a string decimal da API sem fazer conta', () => {
    expect(valorParaApi('1.234,56')).toBe('1234.56');
    expect(valorParaApi('10,5')).toBe('10.5');
    expect(valorParaApi('10.50')).toBe('10.50');
  });

  it('aceita formatos comuns e recusa texto', () => {
    expect(PADRAO_VALOR.test('1.234,56')).toBe(true);
    expect(PADRAO_VALOR.test('99')).toBe(true);
    expect(PADRAO_VALOR.test('abc')).toBe(false);
    expect(PADRAO_VALOR.test('10,555')).toBe(false);
  });

  it('volta para o campo com vírgula', () => {
    expect(valorParaCampo('1234.56')).toBe('1234,56');
  });
});
