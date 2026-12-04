import { diaEMes, mesValido, nomeDoMes, somarMeses } from './mes';

describe('mes', () => {
  it('anda entre meses virando o ano', () => {
    expect(somarMeses('2026-12', 1)).toBe('2027-01');
    expect(somarMeses('2026-01', -1)).toBe('2025-12');
  });

  it('valida o formato AAAA-MM', () => {
    expect(mesValido('2026-12')).toBe(true);
    expect(mesValido('2026-13')).toBe(false);
    expect(mesValido('dezembro')).toBe(false);
  });

  it('formata o nome do mês e a data curta', () => {
    expect(nomeDoMes('2026-12')).toBe('dezembro de 2026');
    expect(diaEMes('2026-12-05')).toBe('05/12');
  });
});
