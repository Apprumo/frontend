# Contrato HTTP (resumo)

Prefixo: `/api/v1/` (ver `ambiente.apiUrl`).
Idioma: pt-BR (rotas e campos JSON).
Canônico: backend `docs/api_rest.md` e `docs/jornadas.md`. Não duplicar fórmulas aqui.

## Base

- Local: `http://localhost:8000/api/v1`
- Produção: URL da **API**, nunca o host da Vercel.

## Endpoints conhecidos

- `POST /auth/cadastro/` — body: `nome`, `email`, `senha` (sem `usuario_id`); 201: `access`, `refresh`
- `POST /auth/login/` — body: `email`, `senha`; 200: `access`, `refresh`; 401: `detail`
- `POST /auth/recuperacao/` — body: `email`; 204 sempre
- `POST /auth/recuperacao/confirmar/` — body: `token`, `nova_senha`; 204
- `POST /auth/refresh/` — body: `refresh`; 200: `access`, `refresh`
- `POST /auth/sair/` — body: `refresh`; 204
- `GET`/`PATCH /auth/usuario/` — Bearer; 200: `id`, `nome`, `email`, `foto` (URL ou `null`), `criado_em`. PATCH multipart: `nome`, `email`, `foto` (arquivo) e/ou `remover_foto` (bool) — todos opcionais (parcial)
- `GET`/`PATCH /auth/usuario/aparencia/` — `modo`, `paleta`, `cor_primaria`, `cores_graficos` (`ServicoPreferencias`)
- `GET`/`PATCH /auth/usuario/painel/` — `quadros`, `resumo`, `grafico_carteira` (`ServicoPreferencias.obterPainel`/`salvarPainel`; o PATCH manda só o que mudou)
- `GET`/`POST /categorias/`; `GET`/`PATCH`/`DELETE /categorias/{id}/` — `id`, `nome`, `criado_em` (`ServicoCategoria`)
- `GET /despesas/?mes=AAAA-MM` — lista do mês com `categoria` {`id`, `nome`}, `data_no_mes`, `situacao` calculada (`ServicoDespesa`)
- `POST /despesas/`; `GET`/`PATCH`/`DELETE /despesas/{id}/` — `descricao`, `observacao`, `valor`, `categoria` (id), `forma_pagamento` (`a_vista`, `conta_a_pagar`, `cartao`, `parcelado`, `vale` — vale alimentação/refeição, já nasce paga), `repeticao` (`variavel`, `fixa`), `data`, `encerrada_em`
- `POST /despesas/{id}/pagar/`, `/desfazer-pagamento/`, `/encerrar/` — body: `mes`
- `GET /rendas/?mes=AAAA-MM`; `POST /rendas/`; `GET`/`PATCH`/`DELETE /rendas/{id}/`; `POST /rendas/{id}/encerrar/` — `descricao`, `valor`, `tipo` (`fixa`, `extra`), `no_vale`, `mes_referencia` (`AAAA-MM`), `encerrada_em` (`ServicoRenda`)
- `GET /resumo-mes/?mes=AAAA-MM` — totais e saldos prontos, `gastos_por_categoria` (com `percentual`), `proximas_a_pagar` com `tipo` `despesa` ou `fatura`, `vale` {`rendas`, `despesas`, `saldo`} fora dos saldos da conta (`ServicoResumoMes`)
- `GET`/`POST /cartoes/`; `GET`/`PATCH`/`DELETE /cartoes/{id}/` — com `comprometido`, `limite_disponivel`, `fatura_atual` calculados (`ServicoCartao`)
- `GET /cartoes/{id}/faturas/{AAAA-MM}/`; `POST …/pagar/`, `…/desfazer-pagamento/` — situação, total, sua parte, lançamentos
- Despesa no cartão: `forma_pagamento` `cartao`/`parcelado` com `cartao` e `numero_parcelas`; na lista do mês, `cartao`, `parcela`, `valor` (do mês) e `valor_total`
- `GET /despesas/{id}/parcelas/`; `POST …/parcelas/pagar-proxima/`, `…/parcelas/desfazer-ultima/`; `POST /parcelamentos/simular/` (`ServicoParcelamento`)
- `GET`/`POST /objetivos/`; `GET`/`PATCH`/`DELETE /objetivos/{id}/`; `POST …/aportes/`, `…/resgates/` — guardado, falta, progresso, média, previsão e `historico` vêm prontos (`ServicoObjetivo`). Criar aceita `ja_guardado`; o aporte aceita `tira_do_saldo: false` (dinheiro de antes do app, origem `saldo_inicial`)
- `GET /objetivos/media/`, `GET /objetivos/reserva/alvo/` — prévias do formulário e da reserva (a conta é da API)
- `POST /objetivos/simular/`; `GET`/`PATCH /objetivos/guardar-todo-mes/`; `GET`/`POST /objetivos/guardar-todo-mes/confirmacoes/`
- `GET /investimentos/?status=`; `POST /investimentos/`; `GET`/`PATCH`/`DELETE /investimentos/{id}/`; `POST …/aportes/`, `…/resgates/`, `…/atualizacoes/`, `…/encerrar/` — resultado, rentabilidade e `historico` prontos (`ServicoInvestimento`)
- `GET /investimentos/demonstrativo/` — totais e distribuição por tipo, ativo e instituição (o gráfico só desenha os percentuais)
- `GET /painel/?mes=AAAA-MM` — números de todos os quadros do início (`ServicoPainel`); o layout vem da preferência do painel
- `GET /amigos/`; `POST /amigos/convites/` (resposta sempre igual); `POST …/convites/{id}/aceitar|recusar|cancelar/`; `POST /amigos/{id}/remover/`; `GET /amigos/{id}/despesas/`; `POST /amigos/{id}/acertos/` (`ServicoAmigos`)
- `GET /compartilhadas/recebidas/`, `/enviadas/`; `POST /compartilhadas/{id}/reconhecer/` (`categoria`), `/nao-reconhecer/`, `/lembrar/`
- Despesa compartilhada: `compartilhamento` (`divisao`, `amigos`, `partes`) no body de `POST`/`PATCH /despesas/`; partes antes de salvar em `POST /despesas/simular-divisao/` (componente `DivisaoCompartilhada`). Na lista: `valor` é a sua parte, `valor_cheio`, `compartilhamento` e `de_amigo`
- `GET`/`POST /contas-bancarias/`; `GET`/`PATCH`/`DELETE /contas-bancarias/{id}/`; `GET /importacoes/bancos/` (`ServicoContas`)
- `GET`/`POST /emprestimos/`; `GET`/`PATCH`/`DELETE /emprestimos/{id}/`; `POST /emprestimos/{id}/devolucoes/`; `POST /emprestimos/{id}/finalizar/`; `GET /emprestimos/resumo/` (a receber/a pagar) (`ServicoEmprestimos`)
- `POST /importacoes/previa-planilha/` (multipart: `arquivo`, `mapeamento` opcional, `sem_modelo`) → abas, sugestão, modelo reconhecido e `resultado`; `GET /importacoes/modelos/`, `DELETE /importacoes/modelos/{id}/` (`ServicoImportacoes.previaPlanilha`, `modelos`, `excluirModelo`; componente `AjustePlanilha`)
- `POST /importacoes/` (multipart; na planilha também `mapeamento`, `salvar_modelo`, `nome_modelo`; `tipo` `conta`, `fatura` ou `planilha` — a planilha .xlsx não manda conta/cartão e o período é opcional; linhas podem trazer `categoria_nome`, categoria nova criada ao confirmar); `GET`/`DELETE /importacoes/{id}/`; `PATCH /importacoes/{id}/linhas/{indice}/`; `POST …/marcar/`, `…/confirmar/`; `GET /importacoes/` (histórico) (`ServicoImportacoes`)
- `GET /notificacoes/` — últimas (até 30) e `nao_lidas`: `id`, `tipo`, `mensagem`, `rota`, `lida`, `lida_em`, `criado_em`; `POST /notificacoes/{id}/ler/`; `POST /notificacoes/ler-todas/`. Gatilhos reais: convite de amizade, convite aceito/recusado, despesa compartilhada, despesa reconhecida/não reconhecida (`ServicoNotificacoes`)

Listas vêm dentro de uma chave (`categorias`, `despesas`, `rendas`, `objetivos`, `investimentos`, `amigos`, `contas`, `emprestimos`, `importacoes`, `pedidos`, `notificacoes`) junto de `mensagem`; o serviço da fatia devolve só a lista.

Campos em português (`valor`, `data_vencimento`). **`usuario` nunca vai no JSON deste cliente** — o backend usa `request.user`.

Tipos TypeScript do cliente **espelham** esse JSON. Não invente propriedade. Valores monetários: string decimal `"10.50"` (não `number`). Exibir com o pipe `dinheiro`. Não somar no Angular.

## Auth

Header `Authorization: Bearer <access>`. 401 em rota autenticada → renovar com `refresh`; se falhar → `/entrar`. 401 de login/cadastro/recuperação permanece na tela pública.

Se um endpoint não estiver nesta lista, não invente: peça a API no backend.
