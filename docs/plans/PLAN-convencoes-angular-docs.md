# PLAN: Convenções Angular nos docs e rules de IA

## Objetivo

Revisar e atualizar **somente** markdown e configuração de IA (rules, skills, agentes) que definem regras, convenções, arquitetura e instruções para agentes.

Precedência: **preservar a regra mais específica e coerente com a arquitetura já definida**. Não substituir por “boas práticas” genéricas (`core/shared/features`, Reactive Forms clássicos, `TransacaoService`, `valor: number`, NgRx).

Esta tarefa **autoriza** reescrever docs de convenção (exceção pontual a “Não reescrever `docs/` sem pedido” em `AGENTS.md`). Docs de produto/contrato/histórico permanecem intactos.

## Pasta

Não há pasta de funcionalidade. Zero `.ts` / `.html` / `.css` da aplicação.

Arquivos-alvo: `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/arquitetura.md`, `docs/ai.md`, opcionalmente uma frase em `docs/api.md`, rules em `.cursor/rules/` e `.claude/rules/`, agente `.claude/agents/frontend-angular.md`, skills de scaffold.

## Docs lidos

- `docs/plans/README.md` (formato)
- `AGENTS.md` (constituição)
- `CLAUDE.md`
- `docs/arquitetura.md`
- `docs/ai.md`
- `docs/api.md`
- `docs/roadmap.md`
- `README.md`
- `.cursor/rules/00-project.mdc`, `idioma.mdc`, `testes.mdc`, `security.mdc`, `sem-calculo.mdc`, `tokens.mdc`
- `.claude/rules/idioma.md`, `angular.md`, `seguranca.md`, `sem-calculo.md`, `tokens.md`
- `.claude/agents/frontend-angular.md`
- `.cursor/skills/scaffold-funcionalidade-angular/SKILL.md` e espelho `.claude/skills/`

## Fora de escopo

- Qualquer código da aplicação (não criar `src/app/core`, não mover fatias, não traduzir Helm).
- Adotar NgRx, Reactive Forms clássicos, Angular Material / Bootstrap / PrimeNG.
- Refatorar pastas existentes para `components/pages/services/models`.
- Split de rotas agora (`loadChildren` + `<fatia>.rotas.ts` só como regra **incremental** para fatia nova e grande).
- Reescrever: `docs/jornadas.md`, campos/endpoints de `docs/api.md` (além da frase opcional), `docs/roadmap.md`, `docs/hospedagem.md`, `docs/plans/PLAN-*.md` históricos, `docs/bugs/README.md`.
- Skills de portão `guarda-contrato-http` e `guarda-sem-calculo-financeiro` (já específicas).
- Commit / push / PR.

## Portões

- [x] Contrato HTTP — **não inventa** endpoint nem campo. Só documentação. Em `docs/api.md`, no máximo uma frase: tipos do cliente espelham o JSON; dinheiro continua string decimal.
- [x] Cálculo financeiro no cliente — **não**. Continua proibido somar com `number`. `valor: number` do pedido genérico é conflito e **não entra** nos docs.

## Decisões já tomadas (não reabrir)

| Pedido genérico | Decisão Apprumo | Onde fica canônico |
|---|---|---|
| `core/` `shared/` `features/` | Manter `nucleo/` `compartilhado/` `funcionalidades/`. Documentar o mapeamento para a IA não criar `src/app/core`. | `docs/arquitetura.md` + checklist em `AGENTS.md` |
| `components/pages/services/models` obrigatórios na fatia | Permitir subpastas **quando a fatia crescer**; não obrigar pasta por arquivo pequeno. Código novo: coesão na fatia. Sem refatoração em massa. | `docs/arquitetura.md` |
| Reactive Forms clássicos | Manter **signal forms** (`@angular/forms/signals`). Espírito: validação no TypeScript, não no template. | `AGENTS.md` + rules Angular |
| `loadChildren` + rotas por feature | Incremental: fatia **nova e grande** pode ter `<fatia>.rotas.ts`; hoje `loadComponent` em `app.routes.ts` é válido. Sem split nesta tarefa. | `docs/arquitetura.md` |
| `TransacaoService` / `XxxService` em inglês | Classe `Servico*` + pt-BR (`ServicoDespesa`, `ServicoAutenticacao`). Arquivo novo da fatia: `<recurso>.service.ts` (já é o padrão em `autenticacao.service.ts`). `servico-auth.ts` / `ServicoAuth` no núcleo permanece. | `AGENTS.md` + scaffold |
| `valor: number` | String decimal `"10.50"`; pipe `dinheiro`; proibido somar com `number`. | `docs/api.md` + `sem-calculo` (já); `AGENTS.md` uma linha |
| NgRx | Não adotar. Signals + serviço da fatia. | `AGENTS.md` + rules Angular |
| `any` | Proibir sem justificativa explícita na mesma mudança. | rules Angular |
| Validação no Angular | UX e feedback de formulário; segurança e regra de negócio são do backend. Cliente não é confiável. | rules segurança + Angular |

## Organização por responsabilidade (não copiar o mesmo bloco)

Hoje as mesmas invariantes se repetem em `AGENTS.md`, `CLAUDE.md`, `docs/ai.md`, `.cursor/rules/00-project.mdc` e `.claude/rules/*`. A implementação **corta duplicata**: cada tema tem um lugar canônico; os outros **apontam** (uma linha + path).

| Tema | Canônico | Espelhos (curtos; apontam) |
|---|---|---|
| Como trabalhar, fluxo, git, índice de docs | `AGENTS.md` | `CLAUDE.md` (só orquestração), `docs/ai.md` (harness) |
| Pastas, o que vai em cada uma, rotas lazy, HTTP no serviço, código novo vs velho | `docs/arquitetura.md` | `AGENTS.md` (checklist de 1 linha + mapeamento), scaffold |
| Harness (comandos, subagents, layout de rules/skills) | `docs/ai.md` | `CLAUDE.md` aponta; **não** repetir paleta/JWT |
| Idioma pt-BR + o que **não** traduzir | `.cursor/rules/idioma.mdc` e `.claude/rules/idioma.md` (mesma regra) | `AGENTS.md` resume exceções da API Angular |
| Angular (standalone, signal forms, inject, sem NgModule, HTTP, `any`, estado, lazy, Spartan, sem NgRx) | `.cursor/rules/angular.mdc` (**criar**) e `.claude/rules/angular.md` (mesma regra) | `AGENTS.md` checklist |
| Dinheiro / não calcular | `.cursor/rules/sem-calculo.mdc` e `.claude/rules/sem-calculo.md` (**preservar**) | `AGENTS.md` uma linha |
| Tokens / paleta | `.cursor/rules/tokens.mdc` e `.claude/rules/tokens.md` (**preservar**) | não repetir em `docs/ai.md` |
| Segurança (JWT, `usuario_id`, `.env`, cliente não confiável) | `.cursor/rules/security.mdc` e `.claude/rules/seguranca.md` | `AGENTS.md` uma linha |
| Testes | `.cursor/rules/testes.mdc` + criar espelho `.claude/rules/testes.md` | `AGENTS.md` TDD uma linha |
| Scaffold da fatia | skills `scaffold-funcionalidade-angular` (Cursor e Claude iguais) | `docs/arquitetura.md` estrutura mínima |
| Invariantes sempre-on no Cursor | `.cursor/rules/00-project.mdc` — lista curta + ponte para `AGENTS.md` / `docs/arquitetura.md` | — |

Espelhos Cursor ↔ Claude devem dizer a **mesma** regra (não duas políticas).

## Checklist de arquivos a tocar

### Atualizar

- [x] `AGENTS.md`
- [x] `docs/arquitetura.md`
- [x] `docs/ai.md`
- [x] `CLAUDE.md`
- [x] `README.md` (apontar `AGENTS.md` + `docs/arquitetura.md` se o parágrafo de IA ainda omitir arquitetura)
- [x] `docs/api.md` — **no máximo** uma frase: tipos TypeScript do cliente espelham o JSON; dinheiro é string decimal (já há o trecho de `"10.50"` / pipe; só completar se faltar o “espelham o JSON”)
- [x] `.cursor/rules/00-project.mdc`
- [x] `.cursor/rules/idioma.mdc`
- [x] `.claude/rules/idioma.md`
- [x] `.claude/rules/angular.md`
- [x] `.cursor/rules/testes.mdc`
- [x] `.cursor/rules/security.mdc`
- [x] `.claude/rules/seguranca.md`
- [x] `.claude/agents/frontend-angular.md`
- [x] `.cursor/skills/scaffold-funcionalidade-angular/SKILL.md`
- [x] `.claude/skills/scaffold-funcionalidade-angular/SKILL.md`

### Criar

- [x] `.cursor/rules/angular.mdc` (espelho de `.claude/rules/angular.md`)
- [x] `.claude/rules/testes.md` (espelho de `.cursor/rules/testes.mdc`)

### Não tocar

- Código da aplicação
- `docs/jornadas.md`, `docs/roadmap.md`, `docs/hospedagem.md`, `docs/plans/PLAN-*.md` (exceto este), `docs/bugs/`
- Skills de portão HTTP/cálculo
- `.cursor/rules/sem-calculo.mdc`, `.claude/rules/sem-calculo.md`, `.cursor/rules/tokens.mdc`, `.claude/rules/tokens.md` (conteúdo já correto; só deixar de duplicá-los em `docs/ai.md` / `CLAUDE.md`)

## Fases

Verificação desta tarefa **não** é `*.spec.ts`. “Testes primeiro” = reler os `.md`/rules em busca de conflitos (lista na Fase 4) **antes** de gravar, e de novo no fim.

### Fase 1 — Constituição, arquitetura e harness

Tasks (ler conflitos primeiro, depois editar):

- [x] **Verificação prévia:** abrir `AGENTS.md`, `docs/arquitetura.md`, `docs/ai.md`, `CLAUDE.md` e anotar duplicatas e o conflito atual `despesa.service.ts` (arquivo ok) vs classe em inglês / `TransacaoService` (rejeitar). Confirmar que `docs/arquitetura.md` já usa `nucleo/` `compartilhado/` `funcionalidades/` e **não** `core/features`.
- [x] `AGENTS.md` — constituição, sem virar tutorial genérico:
  - Como trabalhar + índice de docs (manter).
  - Checklist da IA: pastas Apprumo (com mapeamento `nucleo` = core, `compartilhado` = shared, `funcionalidades` = features — **nunca criar** `src/app/core` nem `features/auth`).
  - Convenções: pt-BR; standalone + signals + zoneless; **signal forms** (não Reactive Forms clássicos); HTTP só no serviço da fatia; classe `Servico*`; `any` proibido; NgRx não; incremental (código novo segue; não refatorar velho nesta linha de docs).
  - Não negociável: uma linha cada para dinheiro string, JWT/`usuario_id`, tokens, portões — detalhes nos canônicos.
  - Corrigir o exemplo `despesa.service.ts` para deixar explícito: arquivo `<recurso>.service.ts`, classe `ServicoDespesa` (não `DespesaService`).
  - Manter “não reescrever `docs/` sem pedido”, esclarecendo que docs de **convenção** só mudam com pedido explícito (como este).
- [x] `docs/arquitetura.md` — árvore **real**; o que vai em `nucleo` vs `compartilhado` vs `funcionalidades/<fatia>`; subpastas opcionais quando a fatia crescer; rotas: `loadComponent` em `app.routes.ts` válido hoje; fatia nova e grande pode ganhar `<fatia>.rotas.ts`; HTTP no serviço; mapeamento explícito contra `core/shared/features`; código novo vs existente (sem migração nesta tarefa).
- [x] `docs/ai.md` — só harness; apontar `AGENTS.md` + `docs/arquitetura.md`; **não** repetir paleta, JWT nem pasta Helm além de um pointer.
- [x] `CLAUDE.md` — só orquestração (quem dispara, caminho de ouro, portões, git/secrets, TDD). Cortar duplicata de idioma/tokens/saldo da seção 5; apontar `AGENTS.md`.
- [x] `README.md` — um parágrafo de IA apontando constituição (`AGENTS.md`) **e** pastas (`docs/arquitetura.md`).
- [x] `docs/api.md` — frase opcional de tipos espelhando JSON (sem novo endpoint).

### Fase 2 — Rules Cursor e Claude (espelhos)

- [x] Relere `idioma`, `angular`, `testes`, `security`/`seguranca`, `00-project` e lista o que cada um ainda copia de outro tema.
- [x] `.cursor/rules/00-project.mdc` — invariantes **curtas** + ponte para `AGENTS.md` e `docs/arquitetura.md` (pastas, signal forms, dinheiro string). Sem tratado completo.
- [x] Idioma (os dois arquivos, mesma lista): `PaginaDespesas`, `ServicoDespesa`, rotas `/despesas` `/entrar`; **não** traduzir `inject`, `signal`, `computed`, `effect`, `input`, `output`, `app.config.ts`, `main.ts`, `provideRouter`, `loadComponent`, `HttpClient`, nomes Helm (`hlmBtn`, etc.). Não contradizer pt-BR das nossas classes.
- [x] Angular: atualizar `.claude/rules/angular.md` e **criar** `.cursor/rules/angular.mdc` com o mesmo texto útil: standalone, sem NgModule novo, `inject`, signal forms, HTTP no serviço da fatia, signals (sem NgRx), lazy `loadComponent` (rotas por fatia só se nova e grande), Spartan, sem `any` sem justificativa, validação = UX.
- [x] `.cursor/rules/testes.mdc` — preservar o que já tem; acrescentar: não apagar teste para ficar verde; não alterar teste para esconder bug. Criar `.claude/rules/testes.md` espelho.
- [x] Segurança (os dois) — preservar JWT, `usuario_id`, `.env`, `sessionStorage`; reforçar: cliente não é confiável; validação Angular não substitui o backend.

### Fase 3 — Agente frontend e scaffold

- [x] `.claude/agents/frontend-angular.md` — pastas Apprumo, signal forms, reutilizar Helm/serviço/pipe antes de criar, informar decisão arquitetural (não “corrigir” para `core/` ou Reactive Forms).
- [x] Skills de scaffold (Cursor e Claude **iguais**): estrutura mínima alinhada à arquitetura — serviço HTTP + página + spec; **sem** forçar `models/` `pages/` `components/` vazios; classe `Servico*`; `loadComponent` em `app.routes.ts`; dinheiro string; sem `usuario_id`.

### Fase 4 — Verificação (relere conflitos)

Reler **todos** os arquivos tocados e falhar a fase se ainda aparecer:

- [x] `src/app/core`, `shared/`, `features/` como pasta **obrigatória** ou exemplo a seguir (o mapeamento “= core/shared/features” é permitido só como tradução)
- [x] `features/auth` vs `funcionalidades/autenticacao`
- [x] Reactive Forms clássicos (`FormBuilder`, `FormGroup`) como padrão
- [x] `valor: number` / somar dinheiro no cliente
- [x] `TransacaoService`, `ExpenseService`, `AuthService` como nome nosso
- [x] NgRx / store global
- [x] `any` liberado
- [x] Tratado de paleta/JWT copiado de novo em `docs/ai.md` ou `CLAUDE.md`
- [x] Espelhos Cursor ≠ Claude no mesmo tema
- [x] Instrução de refatorar código existente nesta tarefa

## Critérios de aceite

- Um lugar canônico por tema (idioma, pastas, HTTP, dinheiro, segurança, testes, harness de IA).
- Mapeamento `nucleo` = core, `compartilhado` = shared, `funcionalidades` = features explícito; a IA não é instruída a criar `src/app/core`.
- Signal forms documentados como padrão (não Reactive Forms clássicos).
- Dinheiro continua string decimal; sem conflito com pipe `dinheiro`.
- `any` proibido sem justificativa explícita.
- Incremental: código novo segue as convenções; código velho não se refatora nesta tarefa (e a tarefa nem mexe em código).
- Sem conflito `features/auth` vs `funcionalidades/autenticacao`.
- Classes `Servico*` em pt-BR; sem `TransacaoService`.
- Só markdown/rules/skills/agente; zero alteração em `.ts`/`.html`/`.css` da aplicação.
- Espelhos Cursor e Claude alinhados.
