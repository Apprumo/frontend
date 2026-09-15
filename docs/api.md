# Contrato HTTP (resumo)

Prefixo: `/api/v1/` (ver `ambiente.apiUrl`).
Idioma: pt-BR (rotas e campos JSON).
Canônico: backend `docs/api_rest.md`. Não duplicar fórmulas aqui.

## Base

- Local: `http://localhost:8000/api/v1`
- Produção: URL da **API**, nunca o host da Vercel.

## Endpoints conhecidos

- `POST /auth/cadastro/`
- `POST /auth/login/`
- `GET`/`POST /despesas/`
- `GET`/`POST /categorias/`
- `GET`/`POST /rendas/`
- `GET`/`POST /cartoes/`

Campos em português (`valor`, `data_vencimento`). **`usuario` nunca vai no JSON deste cliente** — o backend usa `request.user`.

Valores monetários: string decimal `"10.50"`. Exibir com o pipe `dinheiro`. Não somar no Angular.

## Auth

Header `Authorization: Bearer <access>`. 401 → renovar ou `/entrar`.

Se um endpoint não estiver nesta lista, não invente: peça a API no backend.
