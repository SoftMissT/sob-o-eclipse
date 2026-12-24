# ROPA — Registro de Operações de Tratamento de Dados Pessoais (LGPD Art. 37)

**Projeto**: Sob o Eclipse (`sob-o-eclipse`)
**Regime**: ATPP — Agente de Tratamento de Pequeno Porte (Resolução CD/ANPD nº 2/2022)
**Versão**: 1.0 | **Data**: 2026-12-24

> Atenção: este ROPA consolida as operações verificadas no código-fonte e no banco Supabase. Quando o fluxo de cobrança de mesas for ativado, adicionar a operação de faturamento/pagamentos com base legal fiscal (Art. 7º, II e V).

| ID | Operação | Finalidade | Categorias de dados | Titulares | Base legal (LGPD) | Operadores / Destinatários | Transferência Internacional | Prazo de retenção | Medidas de segurança |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| OP-01 | Autenticação Discord OAuth | Identificar o jogador/Mestre e liberar acesso às fichas | `auth.users.id`, `email` (se autorizado), `discord_id`, `discord_handle`, `display_name`, `avatar_url` | Jogadores (18+) e Mestre | Art. 7º, V (execução de contrato / acesso à mesa) | Supabase Inc. (operador), Discord Inc. (controlador independente) | EUA (`us-east-2` — Supabase; EUA — Discord). Requer DPA / Art. 33 + Res. 19/2024 | Enquanto a conta estiver ativa; eliminação imediata via `delete_my_account()` | TLS em trânsito, OAuth2 PKCE/JWT, RLS ativo, sem secrets no frontend |
| OP-02 | Geração de Código Único da Conta | Garantir identificador alfanumérico irrepetível (`SOE-XXXX-XXXX`) | `account_code` (pseudonimizado) | Jogadores (18+) e Mestre | Art. 7º, V e Art. 7º, IX | Supabase Inc. | EUA (`us-east-2`) | Permanente em `account_code_registry` **sem vínculo pessoal** após exclusão da conta | `gen_random_bytes(8)`, constraint `UNIQUE`, trigger imutável, RLS deny-all público |
| OP-03 | Gestão de Fichas e Diário de Campanha | Permitir visualização da ficha e anotações privadas do jogador | `owner_id`, `assigned_discord_id`, `assigned_discord_handle`, dados de ficha, técnicas, inventário, `diary_entries` | Jogadores (18+) | Art. 7º, V | Supabase Inc. | EUA (`us-east-2`) | Enquanto a conta/campanha estiver ativa; eliminação imediata ao excluir a conta | RLS (`owner_id = auth.uid() OR private.is_gm()`), trigger de travas no servidor, sanitização de URLs |
| OP-04 | Controle de Acesso de Mestres | Promover e validar permissões de administração | `discord_id`, `is_master`, `label` | Mestres | Art. 7º, IX (segurança) | Supabase Inc. | EUA (`us-east-2`) | Enquanto o Mestre administrar o sistema | `gm_registry` com RLS deny-all público; `private.is_gm()` fora do schema `public` |
| OP-05 | Entrega de Site Estático | Servir interface web com headers de segurança | IP, User-Agent (logs HTTP de borda) | Visitantes | Art. 7º, IX | Vercel Inc. | EUA / Edge global | Conforme política de retenção de logs da Vercel | HTTPS/HSTS, CSP restrito, `X-Frame-Options: DENY`, zero cookies de rastreamento |
