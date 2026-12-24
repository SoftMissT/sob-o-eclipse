# LGPD Privacy Engineering Status

**Projeto**: Sob o Eclipse (`sob-o-eclipse`)
**Cenário**: C (Híbrido — site publicado na Vercel + autenticação Discord e fichas no Supabase em implantação)
**Enquadramento declarativo**: ATPP (Resolução CD/ANPD nº 2/2022 — intenção de comercializar mesas de RPG, sem tratamento de alto risco identificado)
**Público / ECA Digital**: Maiores de 18 anos / mesa fechada controlada pelo Mestre (cláusula 18+ publicada na Política de Privacidade)
**Início**: 2026-12-24
**Última atualização**: 2026-12-24
**Encarregado / Canal (Res. 2/2022, Art. 11)**: Canal divulgado no modal de Política de Privacidade (pendente incluir e-mail comercial dedicado antes de iniciar vendas)

## Escopo verificado vs. fora do repositório
- **Verificado no código**: `PrivacyPolicyModal.tsx`, `supabaseClient.ts` (`exportOwnPersonalData`, `deleteOwnAccount`), migration `add_lgpd_dsar_delete_account` (`delete_my_account()`), `App.tsx`, `FichasView.tsx`, `vercel.json` (CSP), Supabase Security Advisor (0 alertas em nossas funções).
- **Requer validação externa (jurídico/operações/cloud)**: assinatura/arquivamento dos DPAs da Supabase e Vercel (transferência internacional EUA — Res. 19/2024), revisão jurídica da Política v1.0, definição do e-mail dedicado do titular e atualização do ROPA ao ativar gateway de pagamentos.

## Pipeline atual (C — Híbrido)
- [x] L0 — Setup e enquadramento (ATPP + 18+)
- [x] L1 — Discovery reverso + gap analysis priorizado (`.lgpd/gaps.md`)
- [x] L2 — Inventário de dados e terceiros (`.lgpd/data-map.md`)
- [x] F6–F10 — Controles técnicos P0 no site e no banco (Política de Privacidade + DSAR Exportar JSON + Excluir Conta + `delete_my_account()`)
- [x] F11 — Registro interno de incidentes de 5 anos (`.lgpd/incidents/log.md`)
- [x] F12 — ROPA consolidado (`.lgpd/ROPA.md`) — aprovado em 2026-12-24
- [x] F14 — Política de Privacidade v1.0 (`.lgpd/policies/privacy-policy-v1.md`) — aprovada em 2026-12-24
- [x] F15 — Encerramento da rodada de auditoria técnica (pendências organizacionais residuais registradas em `.lgpd/gaps.md`)

## Pendências organizacionais antes de iniciar vendas comerciais
1. Arquivar os DPAs da Supabase e Vercel (transferência internacional EUA — LGPD Art. 33 / Res. CD/ANPD nº 19/2024).
2. Adicionar e-mail dedicado do Controlador no Canal do Titular (`PrivacyPolicyModal.tsx` e `.lgpd/policies/privacy-policy-v1.md`).
3. Ao ativar cobranças de mesas, integrar gateway regulado (sem armazenar cartão no Supabase) e atualizar `.lgpd/ROPA.md` com a operação de faturamento/guarda fiscal (Art. 7º, II e V; Art. 16, I).
4. Submeter Política v1.0 e ROPA à revisão jurídica formal.

## Artefatos gerados
- `.lgpd/STATUS.md` — atualizado, 2026-12-24
- `.lgpd/data-map.md` — atualizado, 2026-12-24
- `.lgpd/gaps.md` — atualizado, 2026-12-24
- `.lgpd/ROPA.md` — v1.0, 2026-12-24
- `.lgpd/policies/privacy-policy-v1.md` — v1.0, 2026-12-24
- `.lgpd/incidents/log.md` — inicializado, 2026-12-24
