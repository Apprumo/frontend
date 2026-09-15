---
name: melhoria
description: Incremento sobre tela ou comportamento já existente no frontend Apprumo. Invoke with /melhoria. Not for large new features.
disable-model-invocation: true
argument-hint: "[o que melhorar]"
---

# /melhoria

Escopo menor que `/nova-feature`. Argumentos: `$ARGUMENTS`

1. Localize o comportamento atual (delegue `explorador` se precisar).
2. Leia só os docs da fatia. Pergunte clarificação **somente** se mudar contrato HTTP ou se a mudança cheirar a cálculo financeiro.
3. PLAN curto em `docs/plans/PLAN-<slug>.md` (via `planejador` ou direto se for trivial: 1 fase, poucas tasks).
4. Portões contrato/cálculo se aplicável — OK antes de editar.
5. TDD via `frontend-angular`. Não expandir para feature nova (isso é `/nova-feature`).
6. Não commit.
