# Hospedagem (frontend)

Este SPA vai para a **Vercel** (`ng build`). A API Django **não**.

`vercel.json` na raiz: output `dist/apprumo/browser` e rewrite SPA (`/(.*) → /index.html`).

Hoje `src/app/nucleo/ambiente.ts` fixa `apiUrl` em `http://localhost:8000/api/v1`. Não há `fileReplacements` nem env de build. Antes do deploy na Vercel, apontar `apiUrl` para o host da API (Railway/Render/Fly) — nunca o host deste SPA. CORS precisa da origem Vercel no backend.

Não colocar secret de banco, JWT secret nem `.env` no front. Token de acesso fica no browser (`sessionStorage`), nunca em variável de build.
