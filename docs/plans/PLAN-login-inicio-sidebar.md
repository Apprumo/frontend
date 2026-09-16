# PLAN: Login JWT, recuperar senha e /inicio com sidebar

## Objetivo
Completar J2 (entrar contra `POST /auth/login/`), J3 (recuperar senha) e o shell autenticado: após o acesso, ir para `/inicio` vazio com barra lateral (bloco Spartan sticky-header). Sem saldo no cliente (J10 ainda é só domínio).

## Pasta
`src/app/funcionalidades/autenticacao/`, `src/app/funcionalidades/inicio/`, `src/app/compartilhado/layout/`, `src/app/nucleo/`.

## Docs lidos
- backend `docs/jornadas.md` (J1–J5, shell)
- backend `docs/api_rest.md`
- docs/api.md
- docs/arquitetura.md
- docs/roadmap.md (item 2)

## Fora de escopo
- Telas de verdade de despesas/rendas/categorias/conta (só itens de nav; páginas vazias)
- Calcular saldo em `/inicio` (J10)
- Refresh automático no interceptor (J4 completo)
- Dark mode, PWA

## Portões
- [x] Contrato HTTP — **não inventa**. Endpoints do backend: `POST /auth/login/` (`email`, `senha`); `POST /auth/recuperacao/` (`email`); `POST /auth/recuperacao/confirmar/` (`token`, `nova_senha`); `GET /auth/usuario/`; `POST /auth/sair/` (`refresh`). Sem `usuario_id`.
- [x] Cálculo financeiro no cliente — não (`/inicio` é placeholder)

## Fases

### Fase 1 — login e sessão (TDD)
- [x] teste: `entrar` envia `email`/`senha` para `/auth/login/`
- [x] senha do login sem `minLength`
- [x] 200 → guarda `access` e `refresh` → `/inicio`
- [x] 401 → “E-mail ou senha inválidos.”
- [x] cadastro também vai para `/inicio`
- [x] interceptor não trata 401 de login/cadastro/recuperação como sessão morta

### Fase 2 — recuperar senha (TDD)
- [x] `/recuperar` pede e-mail; 204 com mensagem genérica
- [x] `/recuperar/nova` confirma `token` + `nova_senha` → `/entrar`

### Fase 3 — /inicio + sidebar
- [x] teste: `/inicio` exige token e mostra o shell
- [x] barra lateral (Início, Despesas, Rendas, Categorias, Conta; demais desabilitadas)
- [x] header com `nome` de `GET /auth/usuario/`
- [x] Sair chama `POST /auth/sair/`

## Critérios de aceite
- Clicar Entrar dispara `POST /api/v1/auth/login/`
- Sem validação de tamanho da senha no login
- Link Recuperar senha
- Acesso autenticado cai em `/inicio` vazio com sidebar
- Sem `usuario_id`; senha nunca persistida
