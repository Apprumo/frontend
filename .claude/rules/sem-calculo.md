---
paths: "**/*.{ts,html}"
---

# Sem cálculo financeiro no cliente

Saldo, reserva, parcela e aporte vêm da API já prontos. Não some rendas/despesas no cliente.

```ts
// ERRADO
const saldo = rendas - despesas;

// CERTO — mostrar o campo que a API já devolveu
this.valor.set(despesa.valor);
```

Não invente endpoint nem método (`GET /saldo/`, `obterResumo`, …). Só o que estiver em `docs/api.md`.

Formatação (só apresentação): pipe `dinheiro` / `Intl.NumberFormat('pt-BR')`.
String decimal da API (`"10.50"`) não vira soma em `number`.
Mudança que pareça fórmula: skill `guarda-sem-calculo-financeiro` + OK.
