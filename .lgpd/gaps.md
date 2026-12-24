# Gap Analysis LGPD — Sob o Eclipse (Status Final)

Data: 2026-12-24 | Regime: ATPP (Res. CD/ANPD nº 2/2022) | Canal do Titular: `softmisstt@gmail.com`

## Concluídos no código, no banco Supabase e na documentação `.lgpd/`
- [x] **Política de Privacidade v1.0 (Art. 9º)** — `PrivacyPolicyModal.tsx` no rodapé e antes do login Discord, com os 7 elementos legais, transferência internacional (EUA) e restrição **18+**.
- [x] **Canal de Comunicação com o Titular ATPP (Res. 2/2022, Art. 11, § 1º)** — `softmisstt@gmail.com` divulgado no modal e na documentação.
- [x] **DSAR: Exportação de Dados (Art. 18, II e V)** — botão `Exportar meus dados (JSON)` no menu da conta logada.
- [x] **DSAR: Exclusão de Conta (Art. 18, VI)** — botão `Excluir minha conta (LGPD)` + RPC `public.delete_my_account()` + limpeza de `localStorage`.
- [x] **Trilha de Auditoria Append-Only (Art. 46 / Art. 50)** — tabela `public.lgpd_audit_log` (imutável por trigger, leitura restrita a `private.is_gm()`, sem dados pessoais no log) registrando `GM_PERMISSION_CHANGED` e `ACCOUNT_DELETED`.
- [x] **Hardening RLS & CSP** — `private.is_gm()` fora do schema `public`, `gm_registry` e `account_code_registry` em *deny-all* público, `sanitizeMediaUrl()`, CSP restrito em `vercel.json`.
- [x] **Documentação completa em `.lgpd/`** — `ROPA.md`, `data-map.md`, `legal-basis.md`, `vendors/vendors.md`, `transfers/international-transfers.md`, `incidents/runbook.md`, `incidents/log.md` e `policies/privacy-policy-v1.md`.

## Pendências exclusivas externas ao código (ação do Controlador)
1. **Arquivar os DPAs** da Supabase (`https://supabase.com/legal/dpa`) e da Vercel (`https://vercel.com/legal/dpa`) fora do repositório público (Art. 33 / Res. 19/2024).
2. **Quando iniciar cobranças de mesas**: usar gateway regulado (nunca salvar cartão no site) e adicionar a operação fiscal em `.lgpd/ROPA.md` e `.lgpd/vendors/vendors.md`.
3. **Revisão jurídica formal** da Política v1.0 e do ROPA por advogado(a) de proteção de dados antes de escalar vendas.
