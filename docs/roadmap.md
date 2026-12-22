# Roadmap do frontend

Ordem alinhada ao backend. Não pular fatia sem pedido.

1. Scaffold + tokens + harness + Spartan
2. Autenticação (`/entrar`, `/cadastro`, `/recuperar`) — JWT contra a API
3. Categorias (J6) — feito (`/categorias`)
4. Despesas, rendas e resumo do mês (J7–J10) — feito (`/despesas`, `/rendas`, `/inicio`), sem saldo local
4b. Casca web e celular — feito: barra lateral / ☰, painel do perfil, abas com +, boas-vindas
5. Cartões e fatura do mês (J11–J14, J25) — feito (`/cartoes`, `/cartoes/:id`, despesa no cartão e parcelado, `/despesas/:id/parcelas`)
6. Objetivos, reserva, simulador e guardar todo mês (J15–J17) — feito (`/objetivos` com abas, `/objetivos/novo`, `/objetivos/reserva`, `/objetivos/:id`, `/objetivos/:id/editar`)
7. Painel inicial personalizável (J21) e carteira (J18–J20) — feito (`/inicio` com personalizar, `/investimentos`, `/investimentos/novo`, `/investimentos/:id`, `/investimentos/:id/editar`)
8. Amigos e despesas compartilhadas (J26, J27) — feito (`/amigos`, compartilhar no formulário de despesa, etiqueta e filtro na lista)
9. Contas bancárias e importação de extrato (J28, J29) — feito (`/contas`, `/contas/nova`, `/contas/:id/editar`, `/importar`, `/importar/revisar/:id`)
10. Empréstimos concedidos e tomados — feito (`/emprestimos` com a receber/a pagar, `/emprestimos/novo`, `/emprestimos/:id` com parcelas, devoluções e finalizar)

Transversal (depois da autenticação; posição a confirmar):

11. Instalar como app — J23 (PWA: manifest, ícones, service worker só com os arquivos do app)
12. Aparência — J22 — feito (`/conta/aparencia`: modo, paletas, personalizada, prévia ao vivo e aviso ao sair)
13. Sessão de 30 min por inatividade — ajuste em J4 (tokens em `localStorage`)
14. Acesso rápido com biometria / senha do celular — J24, quando a API existir

Referência visual de todas as telas: protótipo no canvas "Apprumo — apresentação do produto" (https://claude.ai/artifact/2ePHjuC2MBYcfvTJvSRGZy).

Fora do MVP: outro kit UI, gráficos que recalculem saldo no cliente, uso com dados sem internet (backend `docs/regras_negocio.md` §15, futuro).
