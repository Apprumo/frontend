# PLAN: Spartan completo no lugar do Material

## Objetivo
Trocar Angular Material por spartan/ui completo (brain via npm + Helm copiado + Tailwind v4), com o tema mapeado nos tokens Apprumo.

## Pasta
`src/estilos/`, `src/styles.css`, `src/app/compartilhado/ui/` (Helm), telas em `funcionalidades/`.

## Docs lidos
- docs/arquitetura.md
- src/estilos/tokens.css
- https://www.spartan.ng/documentation/installation
- Pedido explícito do humano (Spartan completo; Tailwind liberado)

## Fora de escopo
- Login JWT (`docs/roadmap.md` item 2)
- Dark mode
- Copiar todos os primitivos Helm de uma vez (adicionar com `ng g @spartan-ng/cli:ui <nome>` quando a tela precisar)

## Portões
- [ ] Contrato HTTP — não
- [ ] Cálculo financeiro no cliente — não

## Fases

### Fase 1 — stack
- [x] Tailwind v4 (`@import` + PostCSS)
- [x] `@spartan-ng/cli:init` (brain, CDK, preset)
- [x] Helm (todos os primitivos em `compartilhado/ui/`)
- [x] Variáveis Spartan apontando para `--apprumo-*` (não Geist/oklch padrão)
- [x] Remover `@angular/material` e `tema-material.css`

### Fase 2 — tela e harness
- [x] teste da `/entrar` continua verde
- [x] `PaginaEntrar` usa Helm
- [x] AGENTS.md, rules e docs: Spartan + Tailwind; paleta ainda só em `tokens.css`

## Critérios de aceite
- `/entrar` renderiza card + botão Spartan com verde/fundo Apprumo
- Sem Material
- Sem soma de dinheiro; pipe `dinheiro` inalterado
