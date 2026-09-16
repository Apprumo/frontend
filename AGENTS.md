# Apprumo frontend — instruções para agentes

SPA Angular 22 de finanças pessoais. Consome a API Django em outro repositório.
Toda regra de negócio vive no backend. Aqui: telas, rotas, formulários, JWT e formatação BRL.

Este arquivo é a **constituição**. Pastas: `docs/arquitetura.md`. Idioma (lista de exceções): rules `idioma`. Angular (standalone, forms, estado): rules `angular`. Dinheiro: rules `sem-calculo`. Paleta: `src/estilos/tokens.css` e rules `tokens`. Segurança: rules `security` / `seguranca`. Testes: rules `testes`. Harness: `docs/ai.md`.

## Idioma (pt-BR)

Conversa, código (pastas, classes, arquivos, rotas, testes), comentários, mensagens e docs novos em português brasileiro.

Não traduzir a API/CLI do Angular nem Helm copiado. Nossas classes ficam em pt-BR: `PaginaDespesas`, `ServicoDespesa` — nunca `ExpenseList`, `DespesaService`, `TransacaoService`.

O campo da entidade no JSON é `usuario` — este cliente **nunca** envia `usuario_id` / `user_id`.

## Como trabalhar

1. Tarefa substantiva começa por `/nova-feature`, `/melhoria`, `/analisa-bug`, `/corrigir-bug` ou `/revisar`. Sem comando, siga o mesmo fluxo (`docs/ai.md`).
2. Antes de implementar, leia o doc da tabela abaixo. Entenda a pasta da fatia. Reutilize Helm, serviço e pipe existentes; não crie abstração duplicada.
3. Se faltar contrato HTTP, pergunte; não invente endpoint nem campo.
4. Não saia do MVP em `docs/roadmap.md` sem pedido explícito.
5. Não adicione biblioteca, NgModule, NgRx nem pasta `core/` / `features/` sem decisão arquitetural explícita (informe o humano).
6. Código **novo** segue estas convenções na hora. Código **existente**: só o que a tarefa pediu; sem refatoração em massa.
7. Git (commit/push/PR) só se o usuário pedir. Rode testes da fatia quando a mudança for de tela/serviço.
8. Responda sempre em pt-BR.

TypeScript `strict` (já no `tsconfig.json`). Sem `any` sem justificativa técnica na mesma mudança. Tipos do cliente espelham o JSON da API (`docs/api.md`).

## Índice de docs

| Assunto | Arquivo |
|---|---|
| Pastas e telas | `docs/arquitetura.md` |
| Contrato HTTP (resumo) | `docs/api.md` |
| Jornadas de produto | `docs/jornadas.md` |
| Tokens visuais | `src/estilos/tokens.css` |
| Deploy Vercel | `docs/hospedagem.md` |
| Ordem de entrega | `docs/roadmap.md` |
| Harness de IA | `docs/ai.md` |

O contrato canônico da API e as fórmulas de saldo estão no **backend** (`docs/api_rest.md`, `docs/calculos_financeiro.md`). Não copie fórmula para este repo.

## Não negociável

- Dinheiro: string decimal (`"10.50"`); pipe `dinheiro`. Não somar com `number` (rules `sem-calculo`).
- Paleta só em `src/estilos/tokens.css`; telas: `var(--apprumo-*)` ou classes Spartan (rules `tokens`).
- JWT no interceptor. 401 autenticado → refresh; se falhar → `/entrar`. Nunca `usuario_id` no JSON (rules `seguranca`).
- Base URL: `ambiente.apiUrl` (local `http://localhost:8000/api/v1`; produção = host da API, não da Vercel).
- HTTP só no serviço da fatia. Tela injeta o serviço. Exceção: `POST /auth/refresh/` no interceptor (`HttpBackend`, para não reentrar no interceptor). Formulários: signal forms (`@angular/forms/signals`), validação no TypeScript.

## Pastas (não criar `core/` / `shared/` / `features/`)

Equivalente conceitual: `nucleo/` = core, `compartilhado/` = shared, `funcionalidades/` = features. Árvore real e o que vai em cada uma: `docs/arquitetura.md`.

- Arquivo HTTP da fatia: `<recurso>.service.ts`. Classe: `ServicoDespesa`, não `DespesaService`.
- Núcleo: `servico-auth.ts` / `ServicoAuth` (já existe).
- Lazy: `loadComponent` em `app.routes.ts`. Fatia nova e grande pode ter `<fatia>.rotas.ts`.

## Portões — parar e pedir OK

- Inventar ou divergir de endpoint/campo da API (`guarda-contrato-http`).
- Qualquer cálculo financeiro no cliente (`guarda-sem-calculo-financeiro`).

## Não fazer

- Bootstrap, ng-bootstrap, PrimeNG, Angular Material. Não misturar outro kit além do Spartan.
- NgRx / store global. Reactive Forms clássicos (`FormBuilder`, `FormGroup`) como padrão.
- Guardar senha ou secret. Commitar `.env`.
- Reimplementar saldo/reserva no Angular.
- Reescrever `docs/` de produto/contrato sem pedido. Docs de **convenção** (este arquivo, `docs/arquitetura.md`, rules de IA) só mudam com pedido explícito.
