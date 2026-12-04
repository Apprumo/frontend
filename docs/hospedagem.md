# Hospedagem (frontend)

Este SPA vai para a **Vercel** (`ng build`). A API Django **não**.

`vercel.json` na raiz: output `dist/apprumo/browser` e rewrite SPA (`/(.*) → /index.html`).

Hoje `src/app/nucleo/ambiente.ts` fixa `apiUrl` em `http://localhost:8000/api/v1`. Não há `fileReplacements` nem env de build. Antes do deploy na Vercel, apontar `apiUrl` para o host da API (Railway/Render/Fly) — nunca o host deste SPA. CORS precisa da origem Vercel no backend.

Não colocar secret de banco, JWT secret nem `.env` no front. Token de acesso fica no browser (`sessionStorage`), nunca em variável de build.

## Custo

Vercel Hobby (grátis): só uso pessoal, não comercial. Plano completo de custo zero (API, banco, Celery): backend `docs/hospedagem.md`.

## Plataformas (PC, Android, iPhone)

Um só código: este SPA vira **PWA** (J23). Não há app nativo nem publicação em loja.

| Plataforma | Como roda |
|---|---|
| PC | Navegador. Chrome/Edge instalam como app de desktop |
| Android | Chrome → "Instalar app". Para APK próprio, sem Play Store: empacotar o PWA como TWA (Bubblewrap ou PWABuilder), publicar `public/.well-known/assetlinks.json` na Vercel e instalar o APK com "instalar apps desconhecidos" ativado |
| iPhone / iPad | Safari → Compartilhar → "Adicionar à Tela de Início". Sem App Store e sem conta de desenvolvedor Apple |

Decisões para o PLAN de J23:

- Caminho esperado: `ng add @angular/pwa` (manifest + service worker do Angular). É dependência nova: registrar no PLAN e pedir OK.
- Service worker guarda **só** os arquivos do app (JS, CSS, ícones). Respostas da API não entram em cache até existir a fase offline (backend `docs/regras_negocio.md` §15).
- **Sessão no app instalado:** decidido. Tokens em `localStorage` com sessão de 30 min por inatividade (J4) e acesso rápido por biometria/PIN (J24). Implementar via PLAN com OK (portão de segurança).
- **Domínio:** o acesso rápido (J24) fica preso ao domínio do frontend. Escolher o endereço definitivo (ex.: `apprumo.vercel.app` ou domínio próprio) antes de liberar J24.
- Tema antes do Angular carregar: script curto no `index.html` lê a aparência do `localStorage` (J22).
- Layout responsivo a partir de 360 px de largura.
