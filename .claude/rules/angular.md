---
paths: "**/*.{ts,html,css}"
---

# Angular

- Componentes standalone; estado com `signal` / `computed`. Sem NgModule novo.
- HTTP em `*.service.ts` da funcionalidade. Tela só injeta o serviço.
- Lazy route: `loadComponent` em `app.routes.ts`.
- Material: importar o módulo do controle na tela. Não misturar outro kit UI.
- Estilo: só `var(--apprumo-*)`. Tokens em `src/estilos/tokens.css`.
