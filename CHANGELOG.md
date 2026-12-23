# Changelog · Sob o Eclipse

Todas as mudanças relevantes deste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

---

## [Unreleased]

### Planejado
- Autenticação de jogadores via Discord OAuth (Wave 2) integrada com RLS no banco de dados.
- Cofre pessoal de fichas e console administrativo autenticado do Mestre.
- Otimização de imagens restantes em `public/sessoes/` e `public/personagens/` para formato `.webp`.

---

## [1.0.0] - 2026-12-22

### Adicionado
- **Portal da Campanha (`Sob o Eclipse`):** Landing page atmosférica em `#topo` com vídeo em loop, apresentação de Yuseong-gu (Daejeon), núcleo de protagonistas Yusung, linha do tempo pública, últimas sessões e portais de acesso rápido.
- **Módulos Dedicados por Rota:** `#/dossie`, `#/arsenal`, `#/mundo`, `#/mapa`, `#/sessoes`, `#/fichas` e `#/sistema`, com transições suaves via View Transitions API.
- **Sistema Completo (`#/sistema`):** Regras Base, Combate & Manobras, 12 Origens (`d12`) com páginas dedicadas, 5 Classes (`C`–`SS`) com showcase visual, Respirações, Armas & Simulador de Aetherion, Progressão e Vida Civil.
- **Arsenal 3D (`#/arsenal`):** Vitrine interativa em Three.js com 7 armas modeladas em 3D (`.glb`) servidas a partir de `public/arsenal/` e lâminas Nichirin do catálogo público.
- **Lab de Builds & Bandeja de Dados 3D:** Simulador de builds integrado com rolagem física em Three.js, iluminação `RoomEnvironment`, feltro temático do Eclipse e importação de perfis JSON do *Dice So Nice!* (Foundry VTT).
- **Documentação e Governança GitHub:** `README.md`, `LICENSE` (*All Rights Reserved*), `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md` e templates em `.github/`.
- **Configuração de Deploy:** `vercel.json` com build automatizado e auditoria anti-spoiler integrada.

### Alterado
- Atualização da stack para **React 19.3**, **TypeScript 7.1**, **Vite 8.4**, **Tailwind CSS v4**, **Three.js 0.188** e **Lucide React 1.94**.
- Padronização das classes utilitárias do Tailwind CSS v4 para a sintaxe canônica em todos os componentes.
- Desacoplamento dos ativos públicos do Arsenal 3D para `public/arsenal/` com nomes URL-safe.

### Performance
- **Fallback sem Aceleração de Hardware (`src/utils/hardwareAccel.ts`):** Detecção automática de renderização via software (SwiftShader / llvmpipe) para reduzir custo de WebGL, desativar loops pesados de vídeo/partículas e manter fluidez sem GPU dedicada.
- **Code Splitting (`vite.config.ts`):** Separação de chunks (`react-vendor` e `lucide-vendor`) e carregamento lazy das rotas do portal.
- **Cache Imutável:** Política `Cache-Control: public, max-age=31536000, immutable` para `/assets/*` na Vercel.

### Segurança
- **Gate Anti-Spoiler:** Controle centralizado em `src/config/gmReleaseConfig.ts` e script automatizado `pnpm run audit:spoiler` executado antes de cada build/deploy.
- **Cabeçalhos HTTP (Vercel):** `Content-Security-Policy` (CSP), `Strict-Transport-Security` (HSTS), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` e `Permissions-Policy`.
- **Hardening de Supply Chain:** `pnpm-workspace.yaml` com `minimumReleaseAge`, `blockExoticSubdeps`, `strictDepBuilds` e `trustPolicy: no-downgrade`.
