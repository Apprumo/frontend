---
paths: "**/*.{ts,html,css}"
---

# Angular

- Standalone; zoneless (`provideZonelessChangeDetection`); `inject()`; estado com `signal` / `computed`. Sem NgModule novo. Sem NgRx. Specs de componente incluem o provider zoneless.
- Formulários: signal forms (`@angular/forms/signals`). Validação no TypeScript, não no template. Não adote `FormBuilder` / `FormGroup` como padrão.
- HTTP em `*.service.ts` da fatia; classe `Servico*`. Tela só injeta o serviço. Sem `HttpClient` no componente. Exceção: `POST /auth/refresh/` no interceptor com `HttpBackend`.
- Lazy: `loadComponent` em `app.routes.ts`. Fatia nova e grande pode ter `<fatia>.rotas.ts`. Pastas: `docs/arquitetura.md` (`nucleo/`, `compartilhado/`, `funcionalidades/` — não `core/` / `features/`).
- UI: Spartan Helm (`@spartan-ng/helm/...`). Não misturar Material, Bootstrap, PrimeNG.
- Paleta em `src/estilos/tokens.css`. Telas: classes semânticas (`bg-primary`) ou `var(--apprumo-*)`.
- Helm copiado em `src/app/compartilhado/ui/` — nomes da CLI (inglês), não traduzir.
- Sem `any` sem justificativa na mesma mudança. Tipos espelham `docs/api.md`.
- Validação no Angular é UX. Segurança e regra de negócio são do backend.
