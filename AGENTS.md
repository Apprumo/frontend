# Apprumo frontend — instruções para agentes

SPA Angular 22 de finanças pessoais. Consome a API Django em outro repositório.
Toda regra de negócio vive no backend. Aqui: telas, rotas, formulários, JWT e formatação BRL.

## Idioma (pt-BR)

Tudo em português brasileiro: conversa com o humano, código (pastas, classes, arquivos, rotas, testes), comentários, mensagens e docs novos.
Exceções só da CLI/API do Angular: `inject`, `signal`, `app.config.ts`, `main.ts`, `provideRouter`.
O campo da entidade no JSON é `usuario` — este cliente **nunca** envia `usuario_id` / `user_id`.

## Como trabalhar

1. Tarefa substantiva começa por `/nova-feature`, `/melhoria`, `/analisa-bug`, `/corrigir-bug` ou `/revisar`. Sem comando, siga o mesmo fluxo.
2. Antes de implementar, leia o doc da tabela abaixo. Se faltar contrato HTTP, pergunte; não invente endpoint.
3. Não saia do MVP em `docs/roadmap.md` sem pedido explícito.
4. Git (commit/push/PR) só se o usuário pedir.
5. Responda sempre em pt-BR.

## Índice de docs

| Assunto | Arquivo |
|---|---|
| Pastas e telas | `docs/arquitetura.md` |
| Contrato HTTP (resumo) | `docs/api.md` |
| Tokens visuais | `src/estilos/tokens.css` |
| Deploy Vercel | `docs/hospedagem.md` |
| Ordem de entrega | `docs/roadmap.md` |
| Harness de IA | `docs/ai.md` |

O contrato canônico da API e as fórmulas de saldo estão no **backend** (`docs/api_rest.md`, `docs/calculos_financeiro.md`). Não copie fórmula para este repo.

## Não negociável

- Não calcular saldo, reserva, parcela ou aporte no cliente. Só exibir o que a API devolve.
- Dinheiro da API chega como string decimal (`"10.50"`). Formatar com `Intl.NumberFormat('pt-BR')` / pipe `dinheiro`. Não somar com `number`.
- Nenhum componente de tela usa hex/fonte soltos — paleta em `src/estilos/tokens.css`; telas usam `var(--apprumo-*)` ou classes semânticas Spartan (`bg-primary`, `text-muted-foreground`).
- `Authorization: Bearer <access>` via interceptor. 401 → `/entrar`. Nunca `usuario_id` no JSON.
- Base URL: `ambiente.apiUrl` (local `http://localhost:8000/api/v1`; produção = host da API, não da Vercel).

## Stack e layout

- Angular 22, TypeScript, standalone + signals, zoneless. Spartan/ui (brain + Helm) + Tailwind v4, tema mapeado nos tokens.
- Pastas em `src/app/` conforme `docs/arquitetura.md`. Rotas em português (`/entrar`, `/despesas`).
- HTTP em serviços por funcionalidade (`despesa.service.ts` quando existir), nunca na tela.
- Deploy: Vercel (`docs/hospedagem.md`). Testes da tela na mesma mudança. Nomes `*.spec.ts` em pt-BR.

## Portões — parar e pedir OK

- Inventar ou divergir de endpoint/campo da API (`guarda-contrato-http`).
- Qualquer cálculo financeiro no cliente (`guarda-sem-calculo-financeiro`).

## Não fazer

- Bootstrap, ng-bootstrap, PrimeNG, Angular Material. Não misturar outro kit além do Spartan.
- Guardar senha ou secret. Commitar `.env`.
- Reimplementar saldo/reserva no Angular.
- Reescrever `docs/` sem pedido.
