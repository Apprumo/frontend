import { nivelSenha, senhaAceita } from './regras-senha';

describe('nivelSenha', () => {
  it('marca senha curta e simples como fraca', () => {
    expect(nivelSenha('abc')).toBe('fraca');
    expect(senhaAceita('abc')).toBe(false);
  });

  it('marca senha razoável como boa', () => {
    expect(nivelSenha('senha123')).toBe('boa');
    expect(senhaAceita('senha123')).toBe(true);
  });

  it('marca senha completa como forte', () => {
    expect(nivelSenha('Senha1!ab')).toBe('forte');
    expect(senhaAceita('Senha1!ab')).toBe(true);
  });

  it('senha vazia não entra na barra', () => {
    expect(nivelSenha('')).toBe('vazia');
    expect(senhaAceita('')).toBe(false);
  });
});
