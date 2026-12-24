# Política de Privacidade — Sob o Eclipse (Minuta v1.0)

**Vigência**: 2026-12-24 | **Regime**: LGPD (Lei nº 13.709/2018) e Resolução CD/ANPD nº 2/2022 (ATPP)

> Esta minuta espelha integralmente o texto exibido em `src/components/site/PrivacyPolicyModal.tsx` e está alinhada ao `.lgpd/ROPA.md`. Recomenda-se revisão jurídica formal antes do início de vendas comerciais de mesas.

1. **Controlador e Público-Alvo (18+)**: Portal operado sob regime ATPP para gestão de campanhas e mesas de RPG. Acesso autenticado destinado exclusivamente a maiores de 18 anos.
2. **Dados Pessoais Tratados (Art. 9º, I)**: dados de autenticação Discord OAuth (`discord_id`, `discord_handle`, `display_name`, `avatar_url`, e-mail se autorizado), código alfanumérico único (`SOE-XXXX-XXXX`), fichas/diário privado e preferências locais em `localStorage`. Sem cookies de rastreamento, anúncios ou analytics.
3. **Bases Legais (Art. 7º)**: execução de contrato / procedimentos preliminares (Art. 7º, V) e legítimo interesse para segurança de acesso (Art. 7º, IX).
4. **Operadores e Transferência Internacional (Arts. 33 e 39)**: Supabase Inc. (EUA — `us-east-2`), Vercel Inc. (EUA) e Discord Inc. (EUA).
5. **Direitos do Titular (Art. 18) e Autoatendimento**: botões **Exportar meus dados (JSON)** e **Excluir minha conta (LGPD)** disponíveis diretamente no menu da conta logada, além do canal de comunicação com o titular (prazos ATPP: até 15 dias declaração simplificada / até 30 dias declaração completa).
6. **Retenção e Exclusão (Arts. 15 e 16)**: exclusão imediata de perfil, fichas e diário via `delete_my_account()`, mantendo apenas o código anônimo sem vínculo pessoal em `account_code_registry` para impedir reuso.
7. **Canal de Comunicação com o Titular (Res. 2/2022, Art. 11, § 1º)**: atualizar com e-mail dedicado do Controlador antes de iniciar cobranças comerciais.
