# Hospedagem (frontend)

Este SPA vai para a **Vercel** (`ng build`). A API Django **não**.

`vercel.json` na raiz: output `dist/apprumo/browser` e rewrite SPA (`/(.*) → /index.html`).

Produção: `ambiente.apiUrl` (ou env equivalente) aponta para o host da API (Railway/Render/Fly). CORS precisa da origem Vercel no backend.

Não colocar secret de banco, JWT secret nem `.env` no front. Token de acesso fica no browser (`sessionStorage`), nunca em variável de build.
