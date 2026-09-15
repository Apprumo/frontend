---
paths: "**/*.ts"
---

# Segurança

- JWT: header `Authorization: Bearer <access>` no interceptor. 401 → `/entrar`.
- Nunca persistir `usuario_id` / `user_id` nem mandar no JSON.
- Token de acesso em `sessionStorage` via `ServicoAuth`. Sem senha no storage.
- Não logar token nem payload financeiro completo.
- Não commitar `.env`. `ambiente.apiUrl` aponta para a API, não para a Vercel.
- Git commit/push só com pedido explícito do usuário.
