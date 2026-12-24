# Runbook de Resposta a Incidentes de Segurança (Res. CD/ANPD nº 15/2024)

Data: 2026-12-24 | Canal do Controlador: `softmisstt@gmail.com` | Regime: ATPP (Res. 2/2022)

## 1. Contenção imediata (T+0)
1. Registrar data e hora exatas da ciência (`T+0`) em `.lgpd/incidents/log.md`.
2. Se houver suspeita de comprometimento de credenciais:
   - Rotacionar imediatamente o **Client Secret** no Discord Developer Portal e no Supabase Auth.
   - Rotacionar a **Publishable Key** / **Service Role Key** no Supabase.
   - Revogar sessões ativas no painel Supabase Auth.
3. Preservar logs do Supabase (`query_logs` / Auth logs) e da Vercel antes de qualquer limpeza.

## 2. Triagem de notificabilidade (Art. 5º Res. 15/2024 — critério cumulativo)
Um incidente é **notificável** à ANPD e aos titulares quando houver **risco ou dano relevante** **E** envolver ao menos uma das categorias:
- (I) dados sensíveis; (II) crianças, adolescentes ou idosos; (III) dados financeiros; (IV) dados de autenticação em sistemas; (V) sigilo legal/judicial/profissional; (VI) larga escala.

## 3. Prazos (ATPP — Res. 2/2022 Art. 14 + Res. 15/2024 Arts. 6º e 9º)
- **ANPD**: até **6 dias úteis** a partir de `T+0` (ou **3 dias úteis** se houver potencial comprometimento à integridade física/moral dos titulares ou à segurança nacional/pública). Complementação em até 20 dias úteis se preliminar.
- **Titulares**: até **6 dias úteis** (ou **3 dias úteis** nas exceções acima), em linguagem simples via e-mail (`softmisstt@gmail.com`) e Discord da mesa.
- **Registro interno obrigatório (Art. 10)**: manter o registro em `.lgpd/incidents/log.md` por **no mínimo 5 anos**, mesmo quando o incidente **não** for comunicável à ANPD.
