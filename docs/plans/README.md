# Planos de implementação

Arquivos gerados por `/nova-feature` e `/melhoria` (skill `criar-plano`).
São o contrato da implementação — não pular a fase de testes.

Nome: `PLAN-<slug>.md` (ex.: `PLAN-despesas-lista.md`). Texto do PLAN em pt-BR.

## Modelo

```markdown
# PLAN: <título>

## Objetivo
## Pasta
(src/app/funcionalidades/ conforme docs/arquitetura.md)

## Docs lidos
- docs/arquitetura.md
- docs/api.md

## Fora de escopo
(docs/roadmap.md)

## Portões
- [ ] Contrato HTTP (endpoint novo / campo inventado)
- [ ] Cálculo financeiro no cliente (deve permanecer não)

## Fases

### Fase 1
Tasks (testes primeiro):
- [ ] teste de componente
- [ ] implementação (serviço HTTP + tela)
- [ ] formatação BRL se houver valor

## Critérios de aceite
```
