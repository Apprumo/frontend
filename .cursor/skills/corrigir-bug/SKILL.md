---
name: corrigir-bug
description: Aplica correção a partir da análise de /analisa-bug, com TDD. Invoke with /corrigir-bug.
disable-model-invocation: true
argument-hint: "[arquivo docs/bugs opcional]"
---

# /corrigir-bug

Argumentos: `$ARGUMENTS`

1. Use a análise da sessão **ou** o arquivo em `docs/bugs/` (se `$ARGUMENTS` tiver caminho, leia-o).
2. Sem análise: pare e peça `/analisa-bug` primeiro. Não chute o fix.
3. Se a causa for fórmula/saldo no backend: pare. Não “corrija” somando no Angular.
4. Portões se o fix tocar contrato HTTP ou tentação de cálculo — OK antes de editar.
5. TDD: escreva os testes que a análise listou (devem falhar) → implemente via `frontend-angular` → deixe-os verdes.
6. Rode a suíte da fatia. Não commit.
