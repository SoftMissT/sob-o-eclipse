# LGPD Privacy Engineering Status

**Projeto**: Sob o Eclipse (`sob-o-eclipse`)
**Cenário**: C (Híbrido — site publicado na Vercel + autenticação Discord e fichas no Supabase)
**Enquadramento declarativo**: ATPP (Resolução CD/ANPD nº 2/2022 — intenção de comercializar mesas de RPG, sem tratamento de alto risco identificado)
**Público / ECA Digital**: Maiores de 18 anos / mesa fechada controlada pelo Mestre (cláusula 18+ publicada na Política de Privacidade)
**Início**: 2026-12-24
**Última atualização**: 2026-12-24
**Encarregado / Canal (Res. 2/2022, Art. 11)**: ATPP baixo risco — canal dedicado do titular: `softmisstt@gmail.com` (divulgado em `PrivacyPolicyModal.tsx`)

## Escopo verificado vs. fora do repositório
- **Verificado no código e no banco**: `PrivacyPolicyModal.tsx`, `supabaseClient.ts` (`exportOwnPersonalData`, `deleteOwnAccount`), migrations `player_sheets_and_account_codes`, `harden_security_definer_rpc_grants`, `move_is_gm_to_private_schema`, `add_lgpd_dsar_delete_account` e `add_lgpd_audit_log_append_only` (`lgpd_audit_log` append-only), `vercel.json` (CSP), Supabase Security Advisor (0 alertas em nossas funções/tabelas).
- **Ações exclusivas fora do código (Controlador / Jurídico)**: baixar e arquivar os DPAs da Supabase (`https://supabase.com/legal/dpa`) e Vercel (`https://vercel.com/legal/dpa`), revisão jurídica formal antes da comercialização e inclusão de gateway de pagamento no ROPA ao iniciar vendas.

## Pipeline concluído (C — Híbrido)
- [x] L0 — Setup e enquadramento (ATPP + 18+)
- [x] L1 — Discovery reverso + gap analysis (`.lgpd/gaps.md`)
- [x] L2 — Inventário de dados e terceiros (`.lgpd/data-map.md`)
- [x] L3 — Base legal + LIA (`.lgpd/legal-basis.md`)
- [x] L4 — Canal dedicado do titular ATPP (`softmisstt@gmail.com`)
- [x] L5 — Fornecedores/DPAs e transferência internacional (`.lgpd/vendors/vendors.md`, `.lgpd/transfers/international-transfers.md`)
- [x] F6–F10 — Controles técnicos P0 no site e no banco (Política v1.0, DSAR JSON, `delete_my_account()`, `lgpd_audit_log` append-only)
- [x] F11 — Runbook de incidentes + registro de 5 anos (`.lgpd/incidents/runbook.md`, `.lgpd/incidents/log.md`)
- [x] F12 — ROPA consolidado (`.lgpd/ROPA.md`)
- [x] F14 — Política de Privacidade v1.0 (`.lgpd/policies/privacy-policy-v1.md`)
- [x] F15 — Encerramento da implementação técnica LGPD
