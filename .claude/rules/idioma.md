---
paths: "**/*.{ts,css,html,md}"
---

# Idioma pt-BR

Responda em português brasileiro. Código, comentários, mensagens, testes, PLAN e commits novos também em pt-BR.

```ts
// ERRADO
class ExpenseList {}
export class DespesaService {}
// CERTO
class PaginaDespesas {}
export class ServicoDespesa {}
```

- Rotas: `/despesas`, `/entrar`, `/cartoes` — não `/expenses`.
- Testes: `pagina-despesas.spec.ts`, `it('mostra lista vazia')`.
- Arquivo HTTP da fatia: `<recurso>.service.ts`. Classe: `ServicoDespesa`.

Não traduzir (API/CLI/tecnologia): `inject`, `signal`, `computed`, `effect`, `input`, `output`, `app.config.ts`, `main.ts`, `provideRouter`, `loadComponent`, `HttpClient`, `standalone`, `interceptor`, `guard`, nomes Helm (`hlmBtn`, `HlmSidebarImports`). Helm copiado em `compartilhado/ui/` permanece em inglês.
