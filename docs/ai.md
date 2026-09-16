# Harness de IA (Cursor e Claude Code)

Constituição: `AGENTS.md`. Pastas: `docs/arquitetura.md`. Claude Code: `CLAUDE.md`.

## Quem dispara o quê

| Peça | Quem dispara |
|---|---|
| Slash command (`/nova-feature`, …) | Você |
| Subagent (`frontend-angular`, …) | O assistente primário |
| Skill de portão/scaffold | O assistente, quando a tarefa casa |
| Rule | Automático ao editar arquivo |

Você não invoca subagent na mão.

## Caminho de ouro

```text
ideia        → /nova-feature ─┐
incremento   → /melhoria     ─┼→ /revisar → você decide o git
bug          → /analisa-bug  → /corrigir-bug ─┘
                 (só leitura)
```

| Comando | Quando |
|---|---|
| `/nova-feature` | Tela nova (entrar, despesas, cartão, …) |
| `/melhoria` | Incremento em algo que já existe |
| `/analisa-bug` | Causa raiz; grava `docs/bugs/` |
| `/corrigir-bug` | Aplica a análise, com TDD |
| `/revisar` | Diff antes de mergear — sem commit/push/PR |

No Cursor, os mesmos nomes funcionam se as skills em `.cursor/skills/` (espelho de `.claude/skills/`) estiverem carregadas.

## Portões

Parar e pedir OK antes de inventar endpoint/campo ou calcular saldo no cliente — skills `guarda-contrato-http` e `guarda-sem-calculo-financeiro` (`AGENTS.md`).

Git é decisão humana. `.env` não é lido nem editado pela IA.

## Layout dos arquivos de IA

- Rules Cursor: `.cursor/rules/`
- Rules Claude: `.claude/rules/` (mesmo corpo que o Cursor no mesmo tema; `00-project.mdc` só existe no Cursor — Claude usa `AGENTS.md`)
- Skills: `.claude/skills/` e `.cursor/skills/` (espelho)
- Subagents: `.claude/agents/` (não há cópia em `.cursor/agents/`)
- PLANs: `docs/plans/`
- Relatórios de bug: `docs/bugs/`
