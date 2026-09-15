---
name: guarda-contrato-http
description: Portão antes de inventar ou alterar endpoint, campo JSON ou payload HTTP no frontend. Use when changing API client types, services, or request bodies.
---

# Portão — contrato HTTP

**Pare. Não edite ainda.**

1. Liste o path (`/api/v1/...`) e os campos que mudam. Compare com `docs/api.md`.
2. Diga se quebra o backend: campo extra, `usuario_id` no body, tipo diferente, rota em inglês.
3. Confirme: JWT só no header `Authorization`; 401 → `/entrar`.
4. Peça OK explícito. Sem OK, não invente endpoint nem campo.

Se o contrato ainda não existir no backend, pare e peça para criar a API primeiro.
