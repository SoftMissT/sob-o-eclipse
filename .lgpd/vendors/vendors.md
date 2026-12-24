# Fornecedores, Papéis e DPAs (LGPD Art. 39)

Data: 2026-12-24 | Canal do Controlador: `softmisstt@gmail.com`

| Fornecedor | Papel LGPD | Serviço prestado | Link oficial do DPA / Termos | Ação do Controlador |
| --- | --- | --- | --- | --- |
| **Supabase Inc.** | Operador (Art. 39) | Postgres gerenciado (`us-east-2`), Auth OAuth2, RLS | `https://supabase.com/legal/dpa` | Baixar/aceitar o DPA no painel da organização Supabase e arquivar fora do repositório público. |
| **Vercel Inc.** | Operador (Art. 39) | Hospedagem estática SPA, TLS, headers de segurança | `https://vercel.com/legal/dpa` | Baixar/aceitar o DPA da Vercel e arquivar junto aos registros do controlador. |
| **Discord Inc.** | Controlador Independente | Provedor de identidade OAuth2 e CDN de avatares | `https://discord.com/privacy` | Sem necessidade de DPA de operador; manter transparência na Política de Privacidade. |
| **Google LLC (Fonts)** | Terceiro técnico | Entrega de fontes tipográficas (incluindo CJK/coreano) | `https://developers.google.com/fonts/faq/privacy` | Divulgado no mapa de dados; monitorar se há necessidade futura de self-hosting parcial. |

## Checklist ao iniciar vendas de mesas
- Selecionar gateway de pagamento regulado no Brasil (ex.: Stripe Brasil, Mercado Pago ou Pix via instituição autorizada pelo Bacen).
- Nunca trafegar ou armazenar número de cartão, CVV ou dados bancários no Supabase ou no frontend.
- Adicionar o gateway a esta tabela e ao `.lgpd/ROPA.md` antes do primeiro recebimento.
