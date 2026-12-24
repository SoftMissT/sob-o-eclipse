# Base Legal por Atividade e LIA (LGPD Arts. 7º e 10)

Data: 2026-12-24 | Enquadramento: ATPP (Res. CD/ANPD nº 2/2022)

## 1. Matriz de Base Legal

| ID | Atividade | Base Legal (LGPD) | Justificativa objetiva |
| --- | --- | --- | --- |
| OP-01 | Login via Discord OAuth (`discord_id`, `handle`, `display_name`, `avatar_url`, `email`) | **Art. 7º, V** (Execução de contrato / procedimentos preliminares) | Necessário para autenticar o jogador e vincular suas fichas na mesa solicitada/contratada. O escopo `email` é exigido tecnicamente pelo provedor Discord no Supabase Auth e serve para identificação da conta e eventuais recibos de mesas pagas. |
| OP-02 | Código alfanumérico único (`SOE-XXXX-XXXX`) | **Art. 7º, V** e **Art. 7º, IX** | Garante unicidade técnica do cadastro sem expor dados civis ou Discord IDs no frontend. Após exclusão da conta, o código permanece em `account_code_registry` sem vínculo pessoal (dado anônimo para fins de unicidade). |
| OP-03 | Fichas de RPG, inventário e diário privado | **Art. 7º, V** | Núcleo da prestação do serviço de campanha/mesa de RPG. |
| OP-04 | `gm_registry` e trilha `lgpd_audit_log` | **Art. 7º, IX** (Legítimo interesse) | Proteção da integridade das mesas, prevenção de escalonamento de privilégios e comprovação de boas práticas (Art. 46 e Art. 50). |
| OP-05 | Entrega estática e logs de borda (Vercel) | **Art. 7º, IX** | Segurança de rede, mitigação de DDoS e disponibilidade do portal. |

## 2. LIA Simplificado — Legítimo Interesse (Art. 10)

- **Finalidade legítima**: impedir acesso indevido a funções administrativas (`gm_registry`) e manter trilha imutável de auditoria (`lgpd_audit_log`) sem armazenar conteúdo pessoal no log.
- **Necessidade / Minimização**: `gm_registry` guarda apenas o identificador técnico do Mestre; `lgpd_audit_log` registra eventos sem nome, e-mail ou Discord ID do titular.
- **Balanceamento**: sem impacto negativo aos direitos dos titulares; ao contrário, protege a privacidade das fichas e diários contra alterações não autorizadas.
- **Salvaguardas**: RLS deny-all público, funções administrativas isoladas no schema `private` e transparência na Política de Privacidade v1.0.
