import { PipeDinheiro } from './pipe-dinheiro';

describe('PipeDinheiro', () => {
  const pipe = new PipeDinheiro();

  it('formata decimal da API em real', () => {
    expect(pipe.transform('10.50').replace(/\s/g, ' ')).toMatch(/R\$ 10,50/);
  });

  it('devolve vazio para nulo', () => {
    expect(pipe.transform(null)).toBe('');
  });
});
