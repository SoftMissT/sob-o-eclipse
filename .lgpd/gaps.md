# Gap Analysis LGPD — Sob o Eclipse (Priorizado)

Data: 2026-12-24 | Regime: ATPP (Res. CD/ANPD nº 2/2022) + intenção comercial (venda de mesas)

> Distinção obrigatória: cada item indica se é **Obrigação Legal Expressa** ou **Boa Prática Técnica / Gestão de Risco**.

## P0 — Prioridade Crítica (antes de abrir para jogadores pagantes)

1. **Política de Privacidade ausente no site** *(Obrigação Legal Expressa — LGPD Art. 9º)*
   - **Achado**: não existe página ou modal de Política de Privacidade acessível no rodapé ou antes do botão `Entrar com Discord`.
   - **Correção técnica**: criar tela/modal de Política de Privacidade v1.0 com os 7 elementos do Art. 9º (finalidade, forma/duração, identificação do controlador, canal de contato, uso compartilhado e transferência internacional para EUA — Supabase/Vercel/Discord, responsabilidades e direitos do Art. 18) + declaração 18+.

2. **Canal de comunicação com o titular não divulgado** *(Obrigação Legal Expressa — Res. CD/ANPD nº 2/2022, Art. 11, § 1º)*
   - **Achado**: como ATPP sem alto risco, o controlador é dispensado de nomear Encarregado (DPO) formal, **mas é obrigado a divulgar um canal de comunicação** visível para requisições dos titulares.
   - **Correção técnica**: adicionar o e-mail/canal do controlador no rodapé do site e na Política de Privacidade.

3. **Direitos do titular (DSAR: acesso, portabilidade e exclusão de conta) sem fluxo no app** *(Obrigação Legal Expressa — LGPD Art. 18, II, V e VI; Art. 19 com prazos ATPP da Res. 2/2022, Art. 14)*
   - **Achado**: o jogador logado consegue sair da conta (`Sair da Conta`), mas não tem botão para **exportar seus dados pessoais em JSON** nem para **excluir sua conta e seus dados** (`auth.users` + `profiles` + `localStorage`).
   - **Correção técnica**:
     - Botão **"Exportar meus dados (JSON)"** no menu da conta logada (baixa perfil + fichas + diário do próprio titular).
     - Botão **"Excluir minha conta"** chamando RPC segura `delete_my_account()` no Supabase (deleta o próprio `auth.users`, disparando `ON DELETE CASCADE` em `profiles` e desvinculando/apagando fichas conforme política de retenção, mantendo apenas o código anônimo em `account_code_registry` sem vínculo pessoal para impedir reuso) + limpeza das chaves `soe_*` em `localStorage`.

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
