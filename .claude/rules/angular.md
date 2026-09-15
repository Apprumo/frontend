---
paths: "**/*.{ts,html,css}"
---

# Angular

- Componentes standalone; estado com `signal` / `computed`. Sem NgModule novo.
- HTTP em `*.service.ts` da funcionalidade. Tela só injeta o serviço.
- Lazy route: `loadComponent` em `app.routes.ts`.
- UI: Spartan Helm (`@spartan-ng/helm/...`). Não misturar Material, Bootstrap, PrimeNG.
- Paleta em `src/estilos/tokens.css`. Telas: classes semânticas (`bg-primary`) ou `var(--apprumo-*)`.
- Helm copiado em `src/app/compartilhado/ui/` — nomes da CLI (inglês), não traduzir.
