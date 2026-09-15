@AGENTS.md

# Claude Code — orquestração

## 0. Quem dispara o quê

- Você (humano) invoca slash commands: `/nova-feature`, `/melhoria`, `/analisa-bug`, `/corrigir-bug`, `/revisar`.
- O assistente primário planeja e delega. Só ele usa a ferramenta Agent.
- Subagents **não** invocam subagents. O humano **não** invoca subagent na mão.
- Skills de portão/scaffold disparam sozinhas quando a tarefa casa.
- Rules em `.claude/rules/` aplicam-se ao editar arquivos relevantes.

Subagents: `planejador`, `frontend-angular`, `explorador` (read-only), `code-reviewer` (read-only).

## 1. Caminho de ouro

```text
ideia        → /nova-feature ─┐
incremento   → /melhoria     ─┼→ /revisar → humano decide git
bug          → /analisa-bug  → /corrigir-bug ─┘
                 (read-only)
```

Texto livre e **todas** as respostas em pt-BR. Roteie para o mesmo fluxo. Detalhes em `docs/ai.md`.

## 2. Portões (não contornar)

Antes de Editar/Write que invente endpoint/campo ou calcule saldo/parcela/reserva/aporte no cliente:

1. Acione a skill de guarda correspondente.
2. Mostre impacto (telas, serviços HTTP, testes).
3. Espere OK explícito do usuário.

## 3. Git e secrets

Não rode `git commit`, `git push` nem abra PR a menos que o usuário peça nesta mensagem.
Não leia nem edite `.env`. Use `.env.example`.

## 4. TDD

Implementação: teste de componente/pipe que deve falhar → código → suíte da fatia.
`/analisa-bug` não edita código nem grava fora de `docs/bugs/`.

## 5. Idioma e hospedagem

Código, comentários, mensagens, testes e PLAN em pt-BR (`AGENTS.md`).
Este SPA vai para a Vercel (`vercel.json` de static). A API Django **não**.
Não calcule saldo no cliente. Tokens só em `src/estilos/tokens.css`. UI: Spartan + Tailwind; paleta Apprumo no mapeamento de `--primary` etc.
