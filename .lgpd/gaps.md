# Gap Analysis LGPD — Sob o Eclipse (Priorizado)

Data: 2026-12-24 | Regime: ATPP (Res. CD/ANPD nº 2/2022) + intenção comercial (venda de mesas)

> Distinção obrigatória: cada item indica se é **Obrigação Legal Expressa** ou **Boa Prática Técnica / Gestão de Risco**.

## P0 — Prioridade Crítica (CONCLUÍDO NO CÓDIGO E NO BANCO — 2026-12-24)

1. ~~**Política de Privacidade ausente no site**~~ *(Resolvido — `PrivacyPolicyModal.tsx` no rodapé e no modal Discord, v1.0 alinhada ao Art. 9º e cláusula 18+)*
2. ~~**Canal de comunicação com o titular não divulgado**~~ *(Resolvido no layout — seção 7 de `PrivacyPolicyModal.tsx`; pendência residual: incluir e-mail comercial dedicado antes de vender mesas)*
3. ~~**Direitos do titular (DSAR: acesso, portabilidade e exclusão de conta)**~~ *(Resolvido — botões `Exportar meus dados (JSON)` e `Excluir minha conta (LGPD)` via RPC `public.delete_my_account()` + limpeza de `localStorage`)*

## P1 — Prioridade Alta (Operacional / Contratual — fora do código)

4. **Transferência internacional de dados para os EUA (Supabase `us-east-2` e Vercel)** *(Obrigação Legal Expressa — LGPD Art. 33 + Res. CD/ANPD nº 19/2024)*
   - **Achado**: o banco Supabase está na região `us-east-2` (EUA), fora da decisão de adequação da Res. CD/ANPD nº 32/2026 (UE/EEE).
   - **Correção organizacional**: aceitar/arquivar os DPAs do Supabase e da Vercel (verificando cobertura de cláusulas-padrão / mecanismo do Art. 33) e informar expressamente a transferência internacional na Política de Privacidade.

5. **Fluxo futuro de pagamento de mesas** *(Obrigação Legal Expressa quando ativado — Arts. 7º, II e V; 16, I)*
   - **Recomendação**: ao iniciar vendas de mesas, usar gateway regulado (ex.: Stripe, Mercado Pago ou Pix via intermediador), **nunca** armazenar dados de cartão no Supabase e atualizar o ROPA com prazo de guarda fiscal/contábil (Art. 16, I).

6. **Registro interno de incidentes por 5 anos** *(Obrigação Legal Expressa — Res. CD/ANPD nº 15/2024, Art. 10)*
   - **Correção**: criar `.lgpd/incidents/log.md` e runbook mínimo de resposta (prazo ATPP de 6 dias úteis para incidentes notificáveis do Art. 5º).

## P2 — Boas Práticas Técnicas (Privacy by Design — Art. 46, § 2º)

7. **Google Fonts carregadas externamente** *(Boa Prática Técnica)*
   - **Achado**: `index.html` carrega fontes de `fonts.googleapis.com` / `fonts.gstatic.com`, enviando IP do visitante ao Google.
   - **Melhoria futura**: hospedar as fontes localmente em `public/fonts/` e remover o domínio externo do CSP.

8. **Minimização de escopo OAuth do Discord** *(Boa Prática Técnica — Art. 6º, III)*
   - **Achado**: `signInWithOAuth({ provider: 'discord' })` usa o escopo padrão (`identify email`). Avaliar se o e-mail é necessário para contato/recibos de mesas pagas; se não for, restringir ou documentar a finalidade na Política de Privacidade.

## Controles já verificados positivamente no código
- RLS ativo em todas as tabelas (`profiles`, `player_sheets`, `gm_registry`, `account_code_registry`).
- `gm_registry` e `account_code_registry` sem policies públicas (*deny-all*).
- `is_gm()` isolado no schema `private` (0 alertas no Supabase Security Advisor para nossas funções).
- Travas de edição de ficha validadas por trigger no servidor (`enforce_player_sheet_permissions`).
- Zero cookies de analytics/marketing/rastreamento no site.
- Zero Discord IDs pessoais versionados no GitHub público.
