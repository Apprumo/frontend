---
paths: "**/*.{css,html}"
---

# Tokens visuais

Paleta só em `src/estilos/tokens.css` (`--apprumo-*` e `--primary` Spartan). `src/styles.css` só importa o arquivo.

Telas nossas: `var(--apprumo-*)` ou classes Spartan (`bg-primary`, `text-muted-foreground`).

```css
/* ERRADO (tela nossa) */
color: #1B6B4A;

/* CERTO */
color: var(--apprumo-cor-primaria);
/* ou */
@apply text-primary;
```

Helm em `compartilhado/ui/` é copiado da CLI — não reescrever paleta lá; mude os tokens.
Nova cor de marca = `tokens.css` + OK do humano.
Decorativo (gradiente, aura, textura pontilhada, sombra de elevação) é permitido, mas só como token derivado de `--apprumo-paleta-primaria` via `color-mix`/`linear-gradient` em `tokens.css` (`--apprumo-gradiente-*`, `--apprumo-aura-*`, `--apprumo-grade-pontos`, `--apprumo-sombra-*`) — nunca um gradiente ou sombra fixos direto numa tela. Use com moderação (cartão de destaque, cabeçalho, estado vazio, etapa atual), não em toda superfície.
Modo escuro e paletas só pela J22: `.dark` e `[data-paleta="..."]` em `tokens.css`. Cor personalizada do usuário só sobrescreve variáveis de token, nunca vira cor fixa em tela. Sucesso, perigo e aviso não mudam com o tema.
Valores monetários: classe `apprumo-dinheiro` + pipe `dinheiro`.
