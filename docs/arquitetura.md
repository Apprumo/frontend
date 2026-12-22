# Arquitetura do frontend (telas)

SPA Angular 22. Espelha os apps do backend **em pastas de tela**, não em fórmulas.

Toda regra financeira permanece no Django. Este app chama `/api/v1/` e formata BRL.

Constituição dos agentes: `AGENTS.md`. Contrato HTTP: `docs/api.md`. Visual: `src/estilos/tokens.css`.

## Pastas reais

Não use `src/app/core`, `shared/` nem `features/`. O equivalente neste repo:

| Conceito genérico | Pasta Apprumo |
|---|---|
| core | `nucleo/` |
| shared | `compartilhado/` |
| features | `funcionalidades/` |

```text
src/
├── index.html
├── styles.css              # Tailwind + preset Spartan + mapeamento do tema
├── estilos/
│   └── tokens.css          # única paleta Apprumo
└── app/
    ├── app.ts
    ├── app.routes.ts
    ├── nucleo/             # JWT, guardas, interceptor, ambiente
    ├── compartilhado/
    │   ├── layout/
    │   ├── pipe-dinheiro
    │   ├── grafico-fatias  # pizza, rosca, meia-lua, barras e tabela (só desenha percentuais da API)
    │   └── ui/             # Helm (copiado da CLI Spartan; não traduzir)
    └── funcionalidades/
        ├── autenticacao/
        ├── inicio/
        ├── financeiro/     # despesas, rendas, categorias e resumo do mês
        ├── cartoes/        # cartões, fatura do mês e limite
        ├── objetivos/      # objetivos, reserva de emergência, simulador e guardar todo mês
        ├── investimentos/  # carteira, ativo, movimentações e gráfico da carteira
        ├── amigos/         # amigos, convites, reconhecer, acertos e DivisaoCompartilhada
        ├── contas/         # contas bancárias
        ├── emprestimos/    # empréstimos concedidos e tomados, parcelas e resumo a receber/a pagar
        └── importacoes/    # enviar, revisar e confirmar extrato, fatura ou planilha .xlsx
```

## O que vai em cada camada

**`nucleo/`** — infraestrutura global: `ServicoAuth`, `ServicoTema` (aplica modo e paleta no `<html>`; sem HTTP), interceptor JWT, guardas, `ambiente.apiUrl`. Sem tela de fatia. Sem lógica de saldo.

**`compartilhado/`** — reuso real entre fatias: layout autenticado (web e celular), pipe `dinheiro`, seletor de mês, caixa de diálogo, Helm. Não jogue tela de despesa ou serviço de cartão aqui.

**`funcionalidades/<fatia>/`** — uma fatia = um domínio. Página, serviço HTTP da fatia, spec. HTTP nunca na tela.

```text
Componente (apresentação)
    ↓
Servico da fatia (HttpClient)
    ↓
API /api/v1/
```

Subpastas (`components/`, `pages/`, …) só quando a fatia **crescer**. Não crie pasta para um arquivo só.

Código **novo** segue esta árvore. Código **existente** não se migra em massa; só o que a tarefa pediu.

Pastas de fatia que só têm `.gitkeep` são **reserva de nome**. Não implemente nelas sem PLAN; o scaffold não cria pasta vazia por conta própria.

## Rotas

Rotas em português: `/boas-vindas`, `/entrar`, `/cadastro`, `/recuperar`, `/recuperar/enviado`, `/recuperar/nova`, `/inicio`, `/despesas`, `/despesas/nova`, `/despesas/:id`, `/rendas`, `/rendas/nova`, `/rendas/:id`, `/categorias`, `/cartoes`, `/cartoes/novo`, `/cartoes/:id`, `/cartoes/:id/editar`, `/despesas/:id/parcelas`, `/objetivos` (abas `?aba=simulador`, `?aba=guardar`), `/objetivos/novo`, `/objetivos/reserva`, `/objetivos/:id`, `/objetivos/:id/editar`, `/investimentos`, `/investimentos/novo`, `/investimentos/:id`, `/investimentos/:id/editar`, `/amigos`, `/contas`, `/contas/nova`, `/contas/:id/editar`, `/emprestimos`, `/emprestimos/novo`, `/emprestimos/:id`, `/importar`, `/importar/revisar/:id`, `/conta` e `/conta/aparencia`.

Padrão atual: `loadComponent` lazy em `app.routes.ts`. Fatia **nova e grande** pode ter `funcionalidades/<fatia>/<fatia>.rotas.ts` e ser carregada de lá. Não espalhe todas as fatias num `loadChildren` genérico em inglês (`features/auth`).

## O que cada fatia faz

| Pasta | Telas (MVP) | Não faz |
|---|---|---|
| `nucleo/` | JWT, guarda, `apiUrl` | Lógica de saldo |
| `autenticacao/` | `/entrar`, `/cadastro`, `/recuperar`, `/conta` | Guardar senha |
| `inicio/` | `/inicio`: painel de quadros (`quadro-painel`), personalizar (ordem, tamanho, tipo, modelo, quadrinhos) | Inventar saldo; somar quadrinhos |
| `financeiro/` | despesas, rendas, categorias | Somar saldo no cliente |
| `cartoes/` | lista/fatura | Calcular limite localmente além do que a API devolver |
| `objetivos/` | lista em abas, detalhe com guardar/resgatar, formulário, reserva | Calcular média, alvo da reserva ou saldo; tratar guardado como despesa |
| `investimentos/` | carteira (demonstrativo + gráfico), ativo, formulário | Calcular resultado, rentabilidade ou distribuição |
| `amigos/` | `/amigos` (saldos, para reconhecer, aguardando), divisão no formulário de despesa | Dividir valores; mostrar renda de outro participante |
| `contas/` | `/contas`, formulário | Pedir senha do banco |
| `emprestimos/` | `/emprestimos` (a receber/a pagar), formulário, detalhe | Calcular saldo/parcela localmente |
| `importacoes/` | `/importar`, `/importar/revisar/:id` | Ler o arquivo (nem a planilha) no cliente; classificar linhas |

Uma pasta de funcionalidade = uma fatia. Sem “god module”. Componentes standalone; estado com signals; formulários com signal forms; HTTP em `Servico*` da fatia.

## Visual

Única paleta: `src/estilos/tokens.css`. Telas: Helm + classes semânticas Tailwind (`bg-primary`). Sem Angular Material.

Helm novo: `ng g @spartan-ng/cli:ui <nome>` (primitivos já copiados). Brain via `@spartan-ng/brain`.
