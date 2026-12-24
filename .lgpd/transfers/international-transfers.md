# Transferência Internacional de Dados (LGPD Arts. 33–36 e Res. CD/ANPD nº 19/2024)

Data: 2026-12-24

## 1. Fluxos internacionais identificados
- **Supabase Inc. (EUA — região `us-east-2` / Ohio)**: armazenamento de `auth.users`, `profiles`, `player_sheets` e `lgpd_audit_log`.
- **Vercel Inc. (EUA / Edge global)**: entrega do site estático e logs técnicos HTTP.
- **Discord Inc. (EUA)**: autenticação OAuth2 iniciada pelo próprio titular.

## 2. Enquadramento normativo
- A **Resolução CD/ANPD nº 32/2026** reconhece adequação apenas para **União Europeia e EEE** (Islândia, Liechtenstein e Noruega). Portanto, transferências para os **Estados Unidos** não se beneficiam dessa decisão de adequação.
- **Mecanismo aplicável**: contratação de operadores com **DPA contemplando garantias equivalentes / Cláusulas-Padrão Contratuais brasileiras (Res. CD/ANPD nº 19/2024, Anexo II)** ou outra hipótese válida do Art. 33 da LGPD, acompanhada de **transparência explícita ao titular** (já publicada na seção 4 da Política de Privacidade v1.0).

## 3. Alternativa de mitigação futura (opcional)
- Caso o volume comercial cresça, o banco Supabase pode ser migrado para **`sa-east-1` (São Paulo, Brasil)** em um novo projeto/upgrade, reduzindo drasticamente a transferência internacional de dados em repouso.
