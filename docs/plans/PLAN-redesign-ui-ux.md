# PLAN: Redesign UI/UX — alerta global de erro, loading consistente e auditoria de cache

## Objetivo

Atender um briefing amplo de redesign (identidade visual, validação de formulário,
cache/estado, loading, acessibilidade) descobrindo primeiro o que já existe no Apprumo
e implementando só os gaps reais, sem retrabalho do que já funciona.

## Pasta

`src/app/compartilhado/` (componente novo reusado por `funcionalidades/*`), mais edição
pontual em 29 páginas de `funcionalidades/` e em `.claude/rules/tokens.md`.

## Docs lidos

- `AGENTS.md`, `CLAUDE.md`, `docs/arquitetura.md`, `docs/roadmap.md`, `docs/ai.md`
- `.claude/rules/angular.md`, `.claude/rules/tokens.md`, `.claude/rules/testes.md`
- `.claude/skills/melhoria/SKILL.md`, `.claude/skills/criar-plano/SKILL.md`
- `.claude/agents/frontend-angular.md`, `.claude/agents/planejador.md`
- `src/estilos/tokens.css` (555 linhas), `src/app/nucleo/interceptor-cache-leitura.ts`

## Diagnóstico — o que já existia (não foi tocado)

- **Design system**: `tokens.css` já tem paleta derivada por `color-mix`, 6 paletas
  prontas + personalizada, modo escuro, gradiente/aura/textura tokenizados (não fixos),
  tipografia editorial, elevação em camadas, selos de status, listas numeradas e
  indicador de etapas. Não é greenfield — é um redesign anterior já aplicado.
- **Validação de campo**: signal forms (`@angular/forms/signals`) + Spartan Helm já
  colocam borda vermelha (`data-[matches-spartan-invalid=true]`) e mensagem contextual
  (`hlm-field-error`, `role="alert"`) automaticamente — sem código extra por tela.
- **Cache/estado assíncrono**: `interceptorCacheLeitura` (nucleo) já cacheia GET com
  `shareReplay`, deduplica requisições em voo e invalida **tudo** a qualquer escrita
  (POST/PATCH/DELETE) com sucesso — já registrado em `app.config.ts`. Resolve a seção
  "cache inteligente" do briefing sem nenhuma lib nova.
- **Loading**: componente `IndicadorCarregamento` (`app-carregando`, spinner Spartan)
  já existe e é usado em 21 telas via um contador `pendentes()` ou `@else if (!erro())`.
- **Botão de envio**: já desabilita com `[disabled]="form().submitting()"`.

## Gaps reais corrigidos nesta leva

1. **Alerta de erro geral**: era um `<p class="text-destructive text-sm" role="alert">`
   solto, repetido 41 vezes em 26 arquivos, sem ícone nem superfície própria. Criado
   `AlertaErro` (`app-alerta-erro`, `compartilhado/alerta-erro.ts`) sobre `hlm-alert`
   variant destructive + ícone — e trocado nas 26 telas/modais que usavam o padrão
   antigo. Mantida a posição de cada ocorrência (perto do campo ou do fim do form);
   mover todas para o topo do formulário é um passo maior, registrado em "Fora de
   escopo" abaixo.
2. **Loading inconsistente em 3 telas**: `pagina-contas`, `pagina-emprestimos` e
   `pagina-emprestimo-detalhe` mostravam só um texto "Carregando…" em vez do spinner
   padrão. Trocado por `<app-carregando />` (mesmo padrão das outras 21 telas).
3. **`tokens.md` desatualizado**: dizia "sem gradiente", mas `tokens.css` já usa
   gradiente/aura/textura tokenizados há tempo. Atualizado para documentar a regra
   real (decorativo só como token derivado, nunca fixo numa tela).

## Portões

- [ ] Contrato HTTP (endpoint novo / campo inventado) — **não**: nenhuma chamada HTTP
      foi criada ou alterada.
- [ ] Cálculo financeiro no cliente — **não**: nenhum cálculo foi adicionado; o cache
      só guarda a resposta já formatada da API.

## Fases

### Fase 1 — Diagnóstico (feito)
- [x] Mapear arquitetura, convenções, design system e padrões existentes.
- [x] Levantar os 41 usos do erro geral e as 3 lacunas de loading.

### Fase 2 — `AlertaErro` (feito)
- [x] Teste: `alerta-erro.spec.ts` (mostra a mensagem com `role="alert"`).
- [x] Implementação: `compartilhado/alerta-erro.ts` (Spartan `hlm-alert` + ícone).
- [x] Aplicado nas 26 telas/modais (`[mensagem]="mensagem" />` no lugar do `<p>`).

### Fase 3 — Loading consistente (feito)
- [x] `pagina-contas`, `pagina-emprestimos`, `pagina-emprestimo-detalhe`: `app-carregando`.

### Fase 4 — Documentação (feito)
- [x] `tokens.md` atualizado para refletir o design system real.

## Critérios de aceite

- Toda tela chama a API via `Servico*` da fatia; nenhuma tela ganhou `HttpClient` direto.
- Nenhum `usuario_id` / `user_id` foi introduzido em request body.
- Nenhum valor monetário passou a ser somado/calculado no Angular.
- `AlertaErro` só é renderizado dentro de um `@if` controlado pelo signal de erro
  existente — não adiciona estado novo.
- 29 arquivos `.ts` tocados passam na checagem estática (chaves/parênteses balanceados,
  import não quebrado, todo uso de `app-alerta-erro`/`app-carregando` com import e
  entrada em `imports: [...]` correspondentes) — verificado por script, não pela
  suíte real (ver limitação de ambiente abaixo).

## Limitação de ambiente (importante)

O `node_modules` desta cópia, montado do Windows para este shell Linux, está quebrado
para ferramentas de linha de comando (`ng test`, `ng build`, `tsc` falham com módulo
não encontrado mesmo com o pacote presente — provável problema de symlink entre SO).
Não rodei `npm test` / `npm run build` aqui. Rode localmente no Windows antes de
confiar no resultado:

```
npm test
npm run build
```

## Fora de escopo (ver `docs/roadmap.md`)

- Mover todas as 26 ocorrências de `AlertaErro` para o topo do formulário (hoje mantém
  a posição original de cada uma).
- `pagina-conta-formulario`: o `<select>` de bancos carrega sem spinner próprio
  enquanto a lista não chega (só o resto do form já funciona). Não corrigido nesta
  leva por exigir reestruturar o template sem poder rodar os testes da fatia.
- Refino adicional de `tokens.css` além do já existente (está sofisticado; sem
  dependência nova, sem gradiente fixo).
- Auditoria de acessibilidade/responsividade tela a tela (não executada — sem
  navegador disponível neste ambiente para validar visualmente).
- Aplicar o mesmo padrão de `AlertaErro`/loading nas telas que ainda não existem
  (ex.: PWA, biometria — fora do MVP atual, `docs/roadmap.md`).
