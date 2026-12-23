# PLAN: Responsividade desktop/notebook (containers e grids)

## Objetivo

Fazer o sistema aproveitar a largura disponível em notebook/desktop/monitor grande,
mantendo a experiência mobile como está, sem alterar regra de negócio, contrato HTTP
ou remover funcionalidade.

## Pasta

`src/app/funcionalidades/*` (26 páginas) e `src/app/compartilhado/layout/` (casca).

## Docs lidos

- `docs/arquitetura.md`, `.claude/rules/angular.md`, `.claude/rules/tokens.md`
- Auditoria própria: contagem de uso de breakpoints (`sm:`/`md:`/`lg:`/`xl:`/`2xl:`)
  em todo `src/app/funcionalidades`.

## Diagnóstico

Antes da mudança: `sm:` 52 ocorrências, `md:` 83, **`lg:` só 5, `xl:`/`2xl:` 0** em
todo o app. Ou seja: o layout já era bem cuidado até `md` (~768px — celular grande/
tablet), mas praticamente congelado dali para cima. Todo container raiz de página
segue o mesmo padrão `mx-auto flex w-full max-w-<N> flex-col gap-5 p-4 md:p-6`
(confirmado em 26 arquivos, 1 ocorrência por arquivo) — o que tornou a correção
mecânica e segura.

A casca autenticada (`compartilhado/layout/`) já tem sidebar Spartan (web) + abas
fixas (`md:hidden`, só celular) + painéis de perfil/notificação que já viram painel
ancorado no desktop (`md:inset-y-auto md:top-16 md:right-4 md:rounded-3xl md:border`)
— não precisou de mudança. A tela de login/cadastro (`layout-autenticacao.html`) já é
split-screen no desktop — também não precisou de mudança.

## Portões

- [ ] Contrato HTTP — não: nenhuma chamada HTTP tocada.
- [ ] Cálculo financeiro no cliente — não: só classes Tailwind de layout.

## O que foi feito

### 1. Container raiz — escala progressiva de largura (26 páginas)

Adicionado `lg:`/`xl:` ao `max-w-*` do container raiz de cada página, proporcional
ao tamanho original (forms continuam mais estreitos que listas, por legibilidade):

| Original | Agora |
|---|---|
| `max-w-2xl` (formulários simples) | `+ lg:max-w-3xl` |
| `max-w-3xl` | `+ lg:max-w-4xl` |
| `max-w-4xl` | `+ lg:max-w-5xl xl:max-w-6xl` |
| `max-w-5xl` (listas, form de despesa) | `+ lg:max-w-6xl xl:max-w-7xl` |
| `max-w-6xl` (cartão, revisar importação, início) | `+ xl:max-w-[88rem]` |

Não mexi em `layout-autenticacao.html` (login/cadastro, já split-screen) nem em
`pagina-conta.html` (formulário de perfil, estreito por design).

### 2. Listas de cartões — mais colunas em telas largas

- `pagina-objetivos.html` ("Seus objetivos"): `sm:grid-cols-2` → `+ lg:grid-cols-3 xl:grid-cols-4`.
- `pagina-contas.ts` ("Suas contas"): idem.
- `pagina-cartoes.html` (já tinha `lg:grid-cols-3`): `+ xl:grid-cols-4`.

Não toquei nas grades que são linhas de estatística (`grid-cols-2 md:grid-cols-4`,
já ficam largas o suficiente), nem nas que são lista mestre/detalhe de uma coluna só
(amigos, linha de ativo de investimento) nem nos widgets do painel inicial
(`quadro-painel.html` já usa `auto-fill` com `minmax`, se adapta sozinho; e o grid de
6 colunas de `pagina-inicio.html` é o esquema de tamanho dos quadrinhos, não uma lista
— mudar a contagem de colunas mudaria o significado do "tamanho" de cada quadrinho).

### 3. Folha "Novo lançamento" (casca) — `md:hidden`

O botão "+" que abre essa folha já só existe na barra de abas do celular (`md:hidden`),
mas a folha em si (`fixed inset-x-0 bottom-0`, ocupando a largura toda) não tinha o
mesmo `md:hidden` — inofensivo na prática (nunca abre no desktop), mas incoerente.
Adicionado `md:hidden` para deixar explícito.

## Critérios de aceite

- Mobile (`<md`): nenhuma classe removida; comportamento idêntico ao de antes.
- `md`–`lg` (tablet/notebook pequeno): sem mudança visível além do que já existia.
- `lg`/`xl` (notebook grande/monitor): conteúdo usa mais largura em vez de ficar
  numa coluna fixa cercada de vazio; listas de cartão ganham mais colunas.
- Nenhuma chamada HTTP, serializer, rota ou cálculo alterado.
- 59 arquivos no diff (desta leva + da leva anterior) passam checagem estática
  (chaves/parênteses/colchetes balanceados, nenhum import quebrado).

## Limitação de ambiente — teste visual real não foi feito

Não existe aqui um jeito de abrir o app renderizado: o `node_modules` desta cópia
(montada do Windows para este shell Linux) continua quebrado para `ng serve`/`ng
build`/`tsc` (mesmo erro de módulo não encontrado da leva anterior). Não tirei
nenhum screenshot e não posso confirmar visualmente ausência de sobreposição/corte
em cada resolução — só a revisão de código e a checagem estática acima.

Se você rodar `npm start` no Windows e me disser a URL (normalmente
`http://localhost:4200`), eu posso abrir pelo navegador embutido do Claude Desktop
(que roda no seu computador, então alcança o seu `localhost`) e tirar screenshots
reais em várias larguras para confirmar — ou você mesmo pode validar visualmente.

## Fora de escopo

- Reestruturar telas de detalhe (cartão, objetivo, investimento, empréstimo) num
  layout de duas colunas no desktop (conteúdo + painel lateral) — mudança estrutural
  maior, mais arriscada sem poder ver o resultado renderizado.
- Grade de customização do painel inicial (tamanhos dos quadrinhos) — tocar na
  contagem de colunas mudaria a semântica de "tamanho do quadrinho".
- Auditoria de acessibilidade/contraste tela a tela.
