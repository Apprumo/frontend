/** Contrato HTTP: base da API Django. Produção = host da API, não da Vercel. */
export const ambiente = {
  producao: false,
  apiUrl: 'http://localhost:8000/api/v1',
};
