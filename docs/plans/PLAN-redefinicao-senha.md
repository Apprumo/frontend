# PLAN: Fluxo de redefinição de senha

## Objetivo
Depois de solicitar a recuperação, ir para uma tela dizendo que o link vai ao e-mail. O link abre `/recuperar/nova` só com senha e confirmação (sem colar; regras de força). As mesmas regras valem no cadastro.

## Pasta
`src/app/funcionalidades/autenticacao/`

## Docs lidos
- docs/jornadas.md (J1, J3)
- docs/api.md
- docs/arquitetura.md

## Fora de escopo
- Conteúdo do e-mail (backend)
- Login (senha de entrada continua sem essas regras)
- Excluir conta

## Portões
- [x] Contrato HTTP — não inventa. Continua `POST /auth/recuperacao/` (`email`) e `POST /auth/recuperacao/confirmar/` (`token`, `nova_senha`). Token vem da query do link. Confirmação não vai no JSON.
- [x] Cálculo financeiro no cliente — não

## Fases

### Fase 1 — regras de senha (TDD)
- [x] teste das regras (8, maiúscula, minúscula, número, especial)
- [x] cadastro e redefinição usam as mesmas regras
- [x] confirmação obrigatória; colar/copiar bloqueado

### Fase 2 — fluxo recuperar (TDD)
- [x] Entrar: “Esqueci a senha” → `/recuperar`
- [x] Solicitar 204 → `/recuperar/enviado`
- [x] `/recuperar/nova?token=` senha + confirmação; 204 → `/entrar`

## Critérios de aceite
- Três telas: pedir e-mail, avisar o envio, redefinir
- Sem `usuario_id`; senha nunca persistida; confirmação não vai na API
