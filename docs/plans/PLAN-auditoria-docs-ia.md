# PLAN: Correção da auditoria (docs, rules, restos mortos)

## Objetivo

Eliminar as duas fontes de verdade e os ponteiros mortos que a auditoria marcou como risco para a próxima fatia. Sem podar Helm. Sem concatenar `.cursor/` e `.claude/`.

## Pasta

Docs, rules e dois arquivos de `nucleo/`. Sem tela nova.

## Docs lidos

- Auditoria da conversa
- `docs/arquitetura.md`, `docs/jornadas.md`, `docs/roadmap.md`, `docs/ai.md`, `AGENTS.md`

## Fora de escopo

- Podar `compartilhado/ui/`
- ESLint, Prettier script, `apiUrl` de produção (host ainda indefinido)
- Specs de `PaginaConta` / guardas / placeholder

## Portões

- [x] Contrato HTTP — não inventa endpoint. Remove o exemplo `obterResumo()`.
- [x] Cálculo financeiro no cliente — não. Unifica a regra sem-cálculo.

## Fases

### Fase 1

- [x] Ponteiros de `docs/jornadas.md` para arquivos deste repo + prefixo backend
- [x] `docs/roadmap.md` e `docs/arquitetura.md`: categorias (J6) antes de despesas; `financeiro/` inclui categorias; `.gitkeep` = reserva de nome
- [x] Unificar tokens e sem-cálculo (Cursor = Claude); `docs/ai.md` honesto sobre `00-project`
- [x] Exceção do refresh no interceptor; zoneless na rule Angular
- [x] `ehAuthPublica` interno; remover `ambiente.producao`; import de `pagina-conta`; spec de refresh

## Critérios de aceite

- Nenhuma rule Cursor/Claude do mesmo tema com política diferente
- Jornadas não apontam `docs/frontend.md`
- Roadmap não pula J6
- Sem `obterResumo()` nas rules
