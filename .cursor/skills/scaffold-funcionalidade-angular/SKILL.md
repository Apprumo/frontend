---
name: scaffold-funcionalidade-angular
description: Cria uma pasta de funcionalidade no padrão Apprumo (serviço HTTP, rotas, componentes standalone). Use when adding a new feature folder from docs/arquitetura.md.
---

# Scaffold de funcionalidade

Crie `src/app/funcionalidades/<nome>/` só se o nome existir em `docs/arquitetura.md`.

Estrutura mínima:

```text
src/app/funcionalidades/<nome>/
  <recurso>.service.ts      # HTTP; nunca na tela
  pagina-<recurso>.ts
  pagina-<recurso>.html
  pagina-<recurso>.css
  pagina-<recurso>.spec.ts
```

- Nomes de arquivo, classe e rota em pt-BR (`pagina-despesas`, rota `/despesas`).
- Serviço usa `ambiente.apiUrl` + path de `docs/api.md`. Não envie `usuario_id`.
- Estado com `signal`. Paleta em tokens; UI Spartan (`hlmBtn`, `bg-primary`). Sem hex solto na tela.
- Não coloque soma de saldo/parcela/aporte no serviço nem na tela.
- Registre a rota em `app.routes.ts` (lazy `loadComponent`).
- Sem lógica de domínio na primeira commit além do esqueleto, a menos que a tarefa peça a tela.
