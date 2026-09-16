# Contrato HTTP (resumo)

Prefixo: `/api/v1/` (ver `ambiente.apiUrl`).
Idioma: pt-BR (rotas e campos JSON).
Canônico: backend `docs/api_rest.md` e `docs/jornadas.md`. Não duplicar fórmulas aqui.

## Base

- Local: `http://localhost:8000/api/v1`
- Produção: URL da **API**, nunca o host da Vercel.

## Endpoints conhecidos

- `POST /auth/cadastro/` — body: `nome`, `email`, `senha` (sem `usuario_id`); 201: `access`, `refresh`
- `POST /auth/login/` — body: `email`, `senha`; 200: `access`, `refresh`; 401: `detail`
- `POST /auth/recuperacao/` — body: `email`; 204 sempre
- `POST /auth/recuperacao/confirmar/` — body: `token`, `nova_senha`; 204
- `POST /auth/refresh/` — body: `refresh`; 200: `access`, `refresh`
- `POST /auth/sair/` — body: `refresh`; 204
- `GET /auth/usuario/` — Bearer; 200: `id`, `nome`, `email`, `criado_em`
- `GET`/`POST /despesas/`
- `GET`/`POST /categorias/`
- `GET`/`POST /rendas/`
- `GET`/`POST /cartoes/`

Campos em português (`valor`, `data_vencimento`). **`usuario` nunca vai no JSON deste cliente** — o backend usa `request.user`.

Tipos TypeScript do cliente **espelham** esse JSON. Não invente propriedade. Valores monetários: string decimal `"10.50"` (não `number`). Exibir com o pipe `dinheiro`. Não somar no Angular.

## Auth

Header `Authorization: Bearer <access>`. 401 em rota autenticada → renovar com `refresh`; se falhar → `/entrar`. 401 de login/cadastro/recuperação permanece na tela pública.

Se um endpoint não estiver nesta lista, não invente: peça a API no backend.
