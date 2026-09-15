---
name: revisar
description: Portão de prontidão antes de mergear o frontend. Invoke with /revisar. Reviews the diff; does not commit, push, or open a PR.
disable-model-invocation: true
argument-hint: "[branch base, padrão main]"
---

# /revisar

Argumentos: `$ARGUMENTS` (branch base; default `main`).

1. Diff da branch contra a base (`git diff`, `git log`). Não commit, não push, não PR.
2. Delegue `code-reviewer`.
3. Se houver **BLOQUEANTE**: liste e pare. Só corrija após OK explícito.
4. Sem bloqueantes: `pronto para merge` — o humano decide o git.

Checklist mínimo: sem cálculo de saldo no cliente, sem `usuario_id` no body, só `var(--apprumo-*)`, interceptor JWT, testes, secrets no diff.
