# Arquitetura do frontend (telas)

SPA Angular 22. Espelha os apps do backend **em pastas de tela**, não em fórmulas.

Toda regra financeira permanece no Django. Este app chama `/api/v1/` e formata BRL.

## Pastas

```text
src/
├── index.html
├── styles.css
├── estilos/
│   ├── tokens.css
│   └── tema-material.css
└── app/
    ├── app.ts
    ├── app.routes.ts
    ├── nucleo/             # interceptor JWT, auth guard, ambiente
    ├── compartilhado/      # pipe dinheiro, layout
    └── funcionalidades/
        ├── autenticacao/
        ├── financeiro/     # despesas, rendas, categorias
        ├── cartoes/
        ├── objetivos/
        └── reservas/
```

Uma pasta de funcionalidade = uma fatia. Sem “god module”. Componentes standalone; estado com signals; HTTP em serviços da fatia.

Rotas em português: `/entrar`, `/despesas`, `/rendas`, `/cartoes`.

## O que cada fatia faz

| Pasta | Telas (MVP) | Não faz |
|---|---|---|
| `nucleo/` | JWT, guarda, `apiUrl` | Lógica de saldo |
| `autenticacao/` | `/entrar` | Guardar senha |
| `financeiro/` | despesas, rendas | Somar saldo no cliente |
| `cartoes/` | lista/fatura | Calcular limite localmente além do que a API devolver |
| `objetivos/` | lista | Calcular aporte |
| `reservas/` | lista | Tratar reserva como despesa |

## Visual

Única paleta: `src/estilos/tokens.css`. Material mapeado em `tema-material.css`.
