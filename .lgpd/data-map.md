# Mapa de Dados Pessoais — Sob o Eclipse (Preliminar)

Data: 2026-12-24 | Enquadramento: ATPP (Res. CD/ANPD nº 2/2022)

> Este inventário reflete exclusivamente o que foi inspecionado no código-fonte e nas migrations do projeto. Nenhum identificador pessoal real de usuários ou Mestres é armazenado neste documento.

## 1. Atividades de tratamento identificadas no código

| Atividade | Dados pessoais tratados | Categoria | Base legal sugerida (LGPD) | Armazenamento |
| --- | --- | --- | --- | --- |
| Autenticação via Discord OAuth | `auth.users.id`, `email` (se escopo Discord incluir), `discord_id` (`provider_id`), `discord_handle`, `display_name`, `avatar_url` | Comum | Art. 7º, V (execução de contrato / acesso à mesa contratada ou solicitada) | Supabase Auth + `public.profiles` |
| Identificador único de conta | `account_code` (`SOE-XXXX-XXXX`) + histórico em `account_code_registry` | Comum (pseudonimizado) | Art. 7º, V / Art. 7º, IX (segurança e unicidade de cadastro) | `public.profiles` + `public.account_code_registry` |
| Gestão de fichas e pré-cadastro pelo Mestre | `owner_id`, `assigned_discord_id`, `assigned_discord_handle`, fichas de RPG, inventário, técnicas, `diary_entries` (texto livre) | Comum (atenção: texto livre no diário pode conter dados pessoais incidentais) | Art. 7º, V (prestação do serviço de campanha/mesa) | `public.player_sheets` |
| Controle de acesso do Mestre | `discord_id`, `is_master`, `label` | Comum | Art. 7º, IX (segurança e controle de privilégios) | `public.gm_registry` (RLS deny-all público) |
| Preferências e estado local do navegador | Chaves `soe_*` em `localStorage` (tema/packs, builds, rolagens, prévia de fichas) | Técnico / local | Execução local no dispositivo do titular (sem envio automático a servidor) | `window.localStorage` |
| Entrega do site estático e fontes | Endereço IP, User-Agent (logs HTTP da CDN e requisição de fontes) | Comum (técnico) | Art. 7º, IX (entrega e segurança de rede) | Vercel CDN + Google Fonts |

## 2. Cookies, Storage e SDKs

- **Cookies de rastreamento / analytics / ads**: **Nenhum encontrado** no código-fonte.
- **`localStorage`**: usado apenas para sessão Supabase Auth (`sb-*-auth-token`) e estado funcional do app (`soe_*`). Não há rastreadores de terceiros.
- **SDKs externos ativos**: `@supabase/supabase-js` (autenticação e banco de dados), Google Fonts via CSS (`fonts.googleapis.com` / `fonts.gstatic.com`), avatares via `cdn.discordapp.com`.

## 3. Terceiros, Papéis e Transferência Internacional (Arts. 33–36 + Res. 19/2024)

| Terceiro | Papel estimado | Localização / Região | Observação LGPD |
| --- | --- | --- | --- |
| **Supabase Inc.** | Operador (Art. 39) | EUA (`us-east-2` — Ohio) | **Transferência internacional fora da UE/EEE** (não coberta pela Res. CD/ANPD nº 32/2026). Requer DPA + mecanismo do Art. 33 (ex.: Cláusulas-Padrão da Res. 19/2024) e transparência ao titular (Art. 9º). |
| **Vercel Inc.** | Operador (Art. 39) | EUA / Edge global | Hospedagem estática e headers de segurança (`vercel.json`). Requer DPA e transparência sobre logs de acesso. |
| **Discord Inc.** | Controlador independente (OAuth2) | EUA | O titular autentica na própria conta Discord e autoriza o envio de perfil básico. |
| **Google LLC (Google Fonts)** | Terceiro técnico | EUA / Global | Requisição direta do navegador expõe IP. Boa prática futura: hospedar fontes localmente em `public/fonts/`. |

## 4. Triagem de ECA Digital (Lei nº 15.211/2025)

- Produto declarado para **maiores de 18 anos / mesas fechadas controladas pelo Mestre** (sem cadastro aberto com interação pública de menores).
- **Ação recomendada**: registrar declaração explícita de público 18+ na Política de Privacidade e no fluxo de entrada da conta para documentar o afastamento do critério de direcionamento/acesso provável de menores.
