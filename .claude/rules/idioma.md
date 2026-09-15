---
paths: "**/*.{ts,css,html,md}"
---

# Idioma pt-BR

Tudo em português brasileiro: identificadores, comentários, mensagens, testes, PLAN, conversa.

```ts
// ERRADO
class ExpenseList {}
// CERTO
class PaginaDespesas {}
```

- Rotas: `/despesas`, não `/expenses`.
- Testes: `pagina-despesas.spec.ts`, `it('mostra lista vazia')`.
- APIs do Angular (`inject`, `signal`, `computed`) permanecem em inglês.
