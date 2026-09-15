---
name: criar-plano
description: Gera PLAN técnico (fases, TDD, portões) em docs/plans/. Use when planning a feature or writing PLAN-*.md before implementation.
---

# Criar PLAN

Grave `docs/plans/PLAN-<slug>.md` seguindo `docs/plans/README.md`.

Obrigatório no arquivo (pt-BR):

- Objetivo e pasta (`docs/arquitetura.md`)
- Docs lidos (paths)
- Fases → tasks; **testes primeiro** em cada fase
- Portões: contrato HTTP / cálculo no cliente (deve ser “não”)
- Critérios de aceite (tela chama API, formata BRL, sem `usuario_id`)
- Fora de escopo (`docs/roadmap.md`)

Não implemente código neste skill. Não invente contrato fora de `docs/api.md`.
