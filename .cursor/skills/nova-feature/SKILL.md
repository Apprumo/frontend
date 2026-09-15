---
name: nova-feature
description: Fluxo ponta a ponta para tela ou funcionalidade nova no frontend Apprumo (clarificação, PLAN, TDD, implementação). Invoke with /nova-feature.
disable-model-invocation: true
argument-hint: "[descrição da feature]"
---

# /nova-feature

Implemente **só depois** de clarificar e gravar o PLAN. Argumentos: `$ARGUMENTS`

## Passos

1. **Clarificar** — pergunte escopo, critérios e o que fica fora. Não planeje até o humano responder se houver ambiguidade de tela ou contrato.
2. **Ler docs** — `docs/arquitetura.md` (qual pasta), `docs/api.md`, `docs/roadmap.md`. Tokens em `src/estilos/tokens.css`. Não leia fórmulas do backend para reimplementar saldo.
3. **Delegar** ao subagent `planejador` para gravar `docs/plans/PLAN-<slug>.md`.
4. **Aprovar PLAN** — mostre o caminho e espere OK.
5. **Portões** — se a tarefa calcular dinheiro no cliente ou inventar endpoint/campo, acione `guarda-sem-calculo-financeiro` / `guarda-contrato-http` e espere OK **antes** de editar.
6. **Implementar** via `frontend-angular`, TDD (componente/pipe). Não saia de `docs/roadmap.md`.
7. Ao fim: o que mudou, testes rodados, portões pendentes. Não commit.

Não invente endpoint/campo ausente de `docs/api.md`. Código, PLAN, testes e mensagens em pt-BR.
