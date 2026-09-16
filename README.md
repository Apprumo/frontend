# Apprumo — frontend

SPA **Angular 22** de finanças pessoais. Consome a API Django (outro repositório). Deploy na **Vercel**.

Não calcula saldo, reserva, parcela nem aporte. Só chama `/api/v1/` e formata real.

## Stack

- Angular 22 (standalone, signals, zoneless)
- Spartan/ui (brain + Helm) + Tailwind v4, tema em `src/estilos/tokens.css`
- Rotas e código em pt-BR (`AGENTS.md`)

## Desenvolvimento

Node `^22.22.3` (ver `.nvmrc`).

```bash
npm install
npm start
```

App em `http://localhost:4200` (`/entrar`).

```bash
npm test
npm run build
```

API local: `http://localhost:8000/api/v1` (`src/app/nucleo/ambiente.ts`).

## IA

Mesmo caminho de ouro do backend: `/nova-feature`, `/melhoria`, `/analisa-bug`, `/corrigir-bug`, `/revisar`. Constituição: `AGENTS.md`. Pastas (`nucleo/`, `compartilhado/`, `funcionalidades/`): `docs/arquitetura.md`.
