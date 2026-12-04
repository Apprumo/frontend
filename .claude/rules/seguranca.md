---
paths: "**/*.ts"
---

# Segurança

- Bearer no interceptor (`interceptor-jwt.ts`). 401 autenticado → tenta `POST /auth/refresh/` (HttpBackend, fora do interceptor); se falhar → `/entrar`.
- Nunca `usuario_id` / `user_id` no JSON.
- Token em localStorage via ServicoAuth (sessão expira no backend após ~30 min sem uso, J4). Sem senha no storage.
- Sem log de token. Não commitar `.env`.
- O frontend é cliente **não confiável**. Validação no Angular é UX; não substitui o backend.
- Sem secret no código. JWT secret e credenciais de banco não entram neste repo.
- `ambiente.apiUrl` aponta para a API, não para a Vercel.
- Git commit/push só com pedido explícito do usuário.
