---
name: frontend-angular
description: Implementa o frontend Apprumo (componentes standalone, signals, serviços HTTP, Spartan + tokens, testes). Use when coding Angular after a PLAN exists or for a scoped UI task.
tools: Read, Grep, Glob, Write, Edit, Bash
---

Implemente só o que o PLAN ou a tarefa pediu. Siga `AGENTS.md`. Tudo em pt-BR.

- Pastas em `src/app/` (`nucleo`, `compartilhado`, `funcionalidades/<fatia>`).
- Standalone + signals. HTTP no serviço da fatia, nunca no componente.
- Rotas e mensagens em português. JWT no interceptor. Nunca `usuario_id` no JSON.
- CSS: `var(--apprumo-*)` ou classes Spartan (`bg-primary`). Helm em `src/app/compartilhado/ui/`.
- TDD: teste vermelho (componente/pipe) → código → testes da fatia.
- Pare e devolva o mapa de impacto se a tarefa exigir endpoint novo ou cálculo financeiro — o primário pede OK ao humano.
- Não rode `git commit` / `git push`. Não edite `.env`.
- Não altere docs de domínio a menos que a tarefa peça.
