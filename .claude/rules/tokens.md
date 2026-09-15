---
paths: "**/*.{css,html,scss}"
---

# Tokens visuais

Nenhum hex, rgb ou família de fonte soltos no componente.

```css
/* ERRADO */
color: #1B6B4A;
font-family: Arial;

/* CERTO */
color: var(--apprumo-cor-primaria);
font-family: var(--apprumo-fonte);
```

Nova cor de marca = mudança em `src/estilos/tokens.css` + OK do humano. Sem gradiente no MVP.
Valores monetários: classe `apprumo-dinheiro` (`font-variant-numeric: tabular-nums`).
