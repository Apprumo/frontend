# Arquitetura do frontend (telas)

SPA Angular 22. Espelha os apps do backend **em pastas de tela**, não em fórmulas.

Toda regra financeira permanece no Django. Este app chama `/api/v1/` e formata BRL.

## Pastas

```text
src/
├── index.html
├── styles.css              # Tailwind + preset Spartan + mapeamento do tema
├── estilos/
│   └── tokens.css          # única paleta Apprumo
└── app/
    ├── app.ts
    ├── app.routes.ts
    ├── nucleo/             # interceptor JWT, auth guard, ambiente
    ├── compartilhado/
    │   ├── layout/
    │   ├── pipe-dinheiro
    │   └── ui/             # Helm (copiado da CLI Spartan; não traduzir)
    └── funcionalidades/
        ├── autenticacao/
        ├── inicio/
        ├── financeiro/
        ├── cartoes/
        ├── objetivos/
        └── reservas/
```

Uma pasta de funcionalidade = uma fatia. Sem “god module”. Componentes standalone; estado com signals; HTTP em serviços da fatia.

Rotas em português: `/entrar`, `/cadastro`, `/recuperar`, `/recuperar/enviado`, `/recuperar/nova`, `/inicio`, `/despesas`, `/rendas`, `/cartoes`.

Helm novo: `ng g @spartan-ng/cli:ui <nome>` (já estão copiados os primitivos). Brain via `@spartan-ng/brain`.

## O que cada fatia faz

| Pasta | Telas (MVP) | Não faz |
|---|---|---|
| `nucleo/` | JWT, guarda, `apiUrl` | Lógica de saldo |
| `autenticacao/` | `/entrar`, `/cadastro`, `/recuperar`, `/conta` | Guardar senha |
| `inicio/` | `/inicio` (placeholder até J10) | Inventar saldo |
| `financeiro/` | despesas, rendas | Somar saldo no cliente |
| `cartoes/` | lista/fatura | Calcular limite localmente além do que a API devolver |
| `objetivos/` | lista | Calcular aporte |
| `reservas/` | lista | Tratar reserva como despesa |

## Visual

Única paleta: `src/estilos/tokens.css`. Spartan lê `--primary`, `--background` etc. mapeados em `src/styles.css`. Telas: Helm + classes semânticas Tailwind (`bg-primary`). Sem Angular Material.
