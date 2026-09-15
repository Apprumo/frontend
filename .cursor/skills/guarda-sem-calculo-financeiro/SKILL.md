---
name: guarda-sem-calculo-financeiro
description: Portão antes de calcular saldo, reserva, parcela ou aporte no cliente Angular. Use when a task would sum money, derive balances, or reimplement backend formulas in the frontend.
---

# Portão — sem cálculo no cliente

**Pare. Não edite ainda.**

1. Diga qual valor a tela quer mostrar (saldo, parcela, reserva, aporte).
2. Cite o endpoint em `docs/api.md` que **já devolve** esse valor. Se não houver, a feature é do **backend**, não daqui.
3. Confirme: o Angular só formata com `PipeDinheiro` / `Intl.NumberFormat('pt-BR')`.
4. Peça OK só se a alternativa for chamar a API. Sem OK, **não** some `number`, não derive saldo, não copie fórmula.

Se o usuário quiser a conta no browser, recuse e aponte o backend.
