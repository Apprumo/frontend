---
paths: "**/*.{ts,html}"
---

# Sem cálculo financeiro no cliente

Saldo, reserva, parcela e aporte vêm da API já prontos.

```ts
// ERRADO
const saldo = rendas - despesas;

// CERTO
this.servico.obterResumo().subscribe((resumo) => this.resumo.set(resumo));
```

Formatação (só apresentação): pipe `dinheiro` / `Intl.NumberFormat('pt-BR')`.
String decimal da API (`"10.50"`) não vira soma em `number`.
Antes de qualquer conta: skill `guarda-sem-calculo-financeiro`.
