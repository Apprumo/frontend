# PLAN: Style luma, paleta marrom e tela de cadastro

## Objetivo
Trocar o Helm para o style **luma**, aplicar a paleta marrom oklch e montar `/cadastro` no bloco de duas colunas do Spartan (formulário à esquerda, painel à direita), em pt-BR.

## Pasta
`src/app/funcionalidades/autenticacao/`, `src/estilos/tokens.css`, `src/app/compartilhado/ui/` (Helm regenerado).

## Docs lidos
- docs/arquitetura.md
- docs/api.md
- docs/roadmap.md
- backend `docs/api_rest.md` e `docs/jornadas.md` (J1: `nome`, `email`, `senha`)
- Pedido do humano: style luma + snippet `spartan-two-column-login-form` + paleta oklch

## Fora de escopo
- Login social (GitHub) — a API não tem OAuth
- `/inicio` autenticado
- Recuperar senha (`/recuperar`)
- Dark mode com toggle (só as variáveis `.dark` da paleta)

## Portões
- [ ] Contrato HTTP — **não inventa**. `POST /auth/cadastro/` já está em `docs/api.md`; body `nome`, `email`, `senha` vem do backend (`docs/api_rest.md`). Sem `usuario_id`.
- [ ] Cálculo financeiro no cliente — não

## Fases

### Fase 1 — luma + paleta
- [x] `components.json` com `"style": "luma"`
- [x] Regenerar Helm com style luma
- [x] Paleta marrom oklch em `tokens.css` (`:root` e `.dark`); `--apprumo-*` aponta para as mesmas cores

### Fase 2 — cadastro (TDD)
- [x] teste: `/cadastro` mostra título, campos nome/e-mail/senha e link para `/entrar`
- [x] `PaginaCadastro` no layout de duas colunas + signal forms
- [x] `autenticacao.service.ts` chama `POST /auth/cadastro/`
- [x] rota `/cadastro`; `/entrar` aponta para o cadastro

## Critérios de aceite
- Componentes Helm no visual luma (botão/input mais arredondados)
- Primária marrom oklch, não o verde antigo
- `/cadastro` em pt-BR, sem GitHub, sem `usuario_id`
- Senha nunca persistida; `access` só no `ServicoAuth`
- Pipe `dinheiro` inalterado
