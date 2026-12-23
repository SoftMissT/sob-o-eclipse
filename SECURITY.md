# Política de Segurança · Sob o Eclipse

## Versões Suportadas

Apenas a branch principal (`main`) e o deploy de produção ativo na Vercel recebem correções de segurança e atualizações.

| Versão / Branch | Suporte |
| :--- | :--- |
| `main` (produção) | Suportada |
| Branches antigos / builds locais | Não suportados |

---

## Como Reportar uma Vulnerabilidade ou Vazamento

Se você encontrar qualquer vulnerabilidade técnica (XSS, injeção em importação JSON, exposição indevida de arquivos, cabeçalhos incorretos) ou qualquer **vazamento acidental de conteúdo selado / spoiler de campanha**:

1. **Não abra uma Issue pública** nem publique detalhes em servidores abertos.
2. Utilize o recurso **Private Vulnerability Reporting** na aba **Security** deste repositório no GitHub (quando habilitado), ou entre em contato diretamente com o mantenedor (`SoftMissT`) em canal privado.
3. Inclua, se possível:
   - Descrição clara do problema e impacto esperado;
   - Passos objetivos para reproduzir;
   - Rota, arquivo ou payload envolvido.

O mantenedor confirmará o recebimento e priorizará a correção antes de qualquer divulgação.

---

## Arquitetura e Controles de Segurança

### 1. Aplicação Estática sem Credenciais no Cliente
- O portal atual é uma SPA estática sem backend próprio e sem segredos embutidos no bundle.
- Toda persistência do usuário ocorre exclusivamente no navegador via `localStorage` (chaves com prefixo `soe_*`).
- Arquivos `.env`, tokens, chaves de API e dumps privados são bloqueados via `.gitignore` e nunca devem ser versionados.

### 2. Gate Anti-Spoiler
- A visibilidade de módulos de regra e lore é controlada exclusivamente por `src/config/gmReleaseConfig.ts`.
- O script `pnpm run audit:spoiler` (`scripts/anti-spoiler-check.mjs`) varre o código-fonte, ativos públicos e o bundle de produção (`dist/`).
- O deploy na Vercel executa `pnpm run audit:spoiler && pnpm build`, interrompendo a publicação caso qualquer violação seja detectada.

### 3. Proteção de Supply Chain (Dependências)
- O gerenciador oficial é `pnpm` com lockfile (`pnpm-lock.yaml`).
- O arquivo `pnpm-workspace.yaml` impõe hardening de instalação:
  - `minimumReleaseAge` (janela mínima de maturação de pacotes);
  - `blockExoticSubdeps` (bloqueio de subdependências exóticas);
  - `strictDepBuilds` (controle estrito de scripts de build);
  - `trustPolicy: no-downgrade`.

### 4. Cabeçalhos HTTP (Vercel)
Configurados em `vercel.json`:
- `Content-Security-Policy` (restrita a `'self'`, Google Fonts, `data:` e `blob:` para WebGL/exportações; `object-src 'none'`; `frame-ancestors 'none'`)
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

---

## Escopo Fora de Garantia

- Pacotes JSON externos importados manualmente pelo usuário no navegador (Data Manager / _Dice So Nice!_) são de responsabilidade de quem os importa, embora validados por schema antes da aplicação.
