import { convertToParamMap } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { extrairTokenRedefinicao } from './token-url';

describe('extrairTokenRedefinicao', () => {
  it('lê o token da query', () => {
    const snapshot = {
      queryParamMap: convertToParamMap({ token: 'abc.def' }),
      fragment: null as string | null,
    };
    expect(extrairTokenRedefinicao(snapshot)).toBe('abc.def');
  });

  it('lê o token do fragmento #token=', () => {
    const snapshot = {
      queryParamMap: convertToParamMap({}),
      fragment: 'token=abc.def',
    };
    expect(extrairTokenRedefinicao(snapshot)).toBe('abc.def');
  });

  it('query tem precedência sobre o fragmento', () => {
    const snapshot = {
      queryParamMap: convertToParamMap({ token: 'da-query' }),
      fragment: 'token=do-hash',
    };
    expect(extrairTokenRedefinicao(snapshot)).toBe('da-query');
  });
});
