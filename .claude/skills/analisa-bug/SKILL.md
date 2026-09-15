---
name: analisa-bug
description: Investigação read-only de causa raiz no frontend. Invoke with /analisa-bug. Does not edit application code.
disable-model-invocation: true
argument-hint: "[sintoma]"
---

# /analisa-bug

Somente leitura de código. Argumentos: `$ARGUMENTS`

**Proibido:** Edit/Write em `src/`. Se o sintoma for saldo/parcela/reserva errado, diga para analisar **primeiro no backend**.

1. Delegue `explorador` se precisar mapear.
2. Relatório com: sintoma, reprodução, causa em `arquivo:linha` (ou “ainda não há código — hipótese nos docs”), solução proposta, testes que devem falhar antes do fix.
3. **Grave** em `docs/bugs/BUG-<slug>.md` (não deixe só no chat — a sessão pode compactar).
4. Instrua: na **mesma** sessão rode `/corrigir-bug` apontando esse arquivo — só se a causa for UI/HTTP/estado, não fórmula.

Não aplique a correção aqui.
