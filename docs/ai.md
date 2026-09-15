# Harness de IA (Cursor e Claude Code)

Convenções e fluxos do frontend Apprumo. Constituição: `AGENTS.md`. Claude: `CLAUDE.md`.

Conversa, código, testes e mensagens: **português brasileiro**. Hospedagem: `docs/hospedagem.md`.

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

No Cursor, os mesmos nomes funcionam se as skills em `.claude/skills/` forem carregadas.

## Portões

Parar e pedir OK antes de:

- inventar endpoint/campo (`guarda-contrato-http`)
- calcular saldo/parcela/reserva/aporte no cliente (`guarda-sem-calculo-financeiro`)

Git é decisão humana. `.env` não é lido nem editado pela IA (`permissions.deny`).

## Layout

- Rules Cursor: `.cursor/rules/`
- Rules Claude: `.claude/rules/`
- Skills (comandos + procedimentos): `.claude/skills/` (espelho em `.cursor/skills/`)
- Subagents: `.claude/agents/`
- PLANs: `docs/plans/`
- Relatórios de bug: `docs/bugs/`
- Tokens: `src/estilos/tokens.css`
- UI: Spartan (Helm em `src/app/compartilhado/ui/`) + Tailwind v4
