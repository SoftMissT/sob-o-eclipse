<div align="center">

<img src="./public/eclipse-night.webp" alt="Sob o Eclipse Yuseong-gu, Daejeon sob o eclipse carmesim" width="100%" />

# 日蝕 · 일식 SOB O ECLIPSE

**Portal oficial da campanha _Retorno Sombrio_ (Yuseong-gu, Daejeon Coreia do Sul).**  
Compêndio interativo do sistema próprio de RPG, dossiê da mesa, arsenal 3D, cartografia, arquivo de personagens e laboratório de builds e dados.

[![React](https://img.shields.io/badge/React-19.3-141720?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.1-141720?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.4-141720?style=for-the-badge&logo=vite&logoColor=646CFF)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-141720?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js-0.188-141720?style=for-the-badge&logo=threedotjs&logoColor=ECEAE4)](https://threejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-11.24-141720?style=for-the-badge&logo=pnpm&logoColor=F69220)](https://pnpm.io/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-141720?style=for-the-badge&logo=vercel&logoColor=ECEAE4)](https://vercel.com/)
[![License](https://img.shields.io/badge/Licen%C3%A7a-All_Rights_Reserved-7F1D1D?style=for-the-badge)](./LICENSE)

[Visão Geral](#-visão-geral) · [Galeria](#-galeria-visual) · [Módulos](#-módulos-do-portal) · [Instalação](#-instalação-e-execução-local) · [Segurança](#-segurança-e-anti-spoiler) · [Changelog](./CHANGELOG.md) · [Licença](#-licença-e-propriedade-intelectual)

</div>

---

## Visão Geral

**Sob o Eclipse** é uma Single Page Application (SPA) estática em PT-BR projetada para jogadores e Mestre da campanha _Retorno Sombrio_. O portal combina narrativa visual, consulta rápida de regras, vitrine interativa de armas em 3D e ferramentas de mesa sem dependência de backend no estágio atual.

### Destaques Técnicos

- **Zero vazamento de spoilers:** Módulos fechados pelo Mestre passam por controle centralizado (`src/config/gmReleaseConfig.ts`) e auditoria automatizada (`pnpm run audit:spoiler`) antes de cada build.
- **Compatibilidade sem aceleração de hardware:** Detecção automática de renderização via software (SwiftShader / llvmpipe) para reduzir custo de WebGL, desativar loops pesados de vídeo/partículas e manter fluidez em máquinas sem GPU dedicada.
- **Bandeja de dados 3D + _Dice So Nice!_:** Renderização física em Three.js com importação de temas JSON do módulo _Dice So Nice!_ (Foundry VTT).
- **Persistência local isolada:** Preferências, builds e pacotes importados ficam exclusivamente em `localStorage` (`soe_*`).

---

## Galeria Visual

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./public/fundos/bg-topo.webp" alt="Capa Yuseong-gu sob o Eclipse" width="100%" />
      <br />
      <sub><b>Capa & Universo</b> Daejeon sob o Eclipse</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/fundos/bg-arsenal.webp" alt="Arsenal 3D Lâminas e Armas" width="100%" />
      <br />
      <sub><b>Arsenal 3D</b> Vitrine de Armas & Aetherion</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/fundos/bg-sistema.webp" alt="Sistema Manual de Regras" width="100%" />
      <br />
      <sub><b>Sistema</b> Regras, Classes, Origens & Lab 3D</sub>
    </td>
  </tr>
</table>

---

## Módulos do Portal

| Rota        | Módulo      | Descrição                                                                                                                                                                   |
| :---------- | :---------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `#topo`     | **Capa**    | Landing page atmosférica da campanha, núcleo Yusung, linha do tempo e últimas sessões.                                                                                      |
| `#/dossie`  | **Dossiê**  | Premissa da mesa, documentos de abertura e arquivos liberados.                                                                                                              |
| `#/arsenal` | **Arsenal** | Vitrine 3D interativa das armas descobertas, propriedades e metais.                                                                                                         |
| `#/mundo`   | **Mundo**   | Cronologia pública e contexto de Yuseong-gu, Daejeon.                                                                                                                       |
| `#/mapa`    | **Mapa**    | Cartografia interativa com pontos de interesse revelados em mesa.                                                                                                           |
| `#/sessoes` | **Sessões** | Diário ilustrado das sessões concluídas e registro da próxima mesa.                                                                                                         |
| `#/fichas`  | **Fichas**  | Arquivo de personagens (`9:16`) separado por facções e estado de descoberta.                                                                                                |
| `#/sistema` | **Sistema** | Manual completo: Regras Base, Combate & Manobras, 12 Origens (`d12`), 5 Classes (`C`–`SS`), Respirações, Simulador de Aetherion, Progressão e **Lab de Builds & Dados 3D**. |

---

## Stack e Estrutura

- **Frontend:** React 19.3, TypeScript 7.1, Vite 8.4, Tailwind CSS v4 (`@tailwindcss/vite`)
- **3D & WebGL:** Three.js (`three@0.188.0`)
- **Ícones:** Lucide React
- **Testes:** Vitest
- **Pacotes & Deploy:** pnpm 11 (`pnpm-workspace.yaml` com hardening de supply-chain) + Vercel (`vercel.json`)

```text
sob-o-eclipse/
├── .github/              # Templates de Issue e Pull Request
├── public/               # Ativos estáticos públicos (fundos, mapa, fichas, sessões)
├── scripts/              # Auditoria anti-spoiler (anti-spoiler-check.mjs)
├── src/
│   ├── components/       # UI do portal, showcase de classes/origens, dados 3D e seções
│   ├── config/           # Fonte única de liberação de módulos (gmReleaseConfig.ts)
│   ├── data/             # Catálogo público de regras, origens, classes e respirações
│   ├── types/            # Contratos TypeScript do sistema
│   └── utils/            # Store local, validação de packs, exportação Foundry e fallback de GPU
├── LICENSE               # Todos os direitos reservados
├── CHANGELOG.md          # Histórico de versões (Keep a Changelog)
├── SECURITY.md           # Política de segurança e divulgação responsável
├── CONTRIBUTING.md       # Diretrizes para colaboradores autorizados
├── CODE_OF_CONDUCT.md    # Código de conduta
└── vercel.json           # Configuração de build e headers HTTP de segurança
```

---

## Instalação e Execução Local

### Pré-requisitos

- **Node.js** 20+
- **pnpm** 11+ (`corepack` ou instalação standalone)

### Passos

```bash
# 1. Instalar dependências respeitando o lockfile
pnpm install

# 2. Iniciar servidor local de desenvolvimento
pnpm dev
```

### Scripts Disponíveis

| Comando                  | Função                                                                      |
| :----------------------- | :-------------------------------------------------------------------------- |
| `pnpm dev`               | Inicia o servidor local Vite com HMR.                                       |
| `pnpm run typecheck`     | Executa verificação estrita de tipos (`tsc --noEmit -p tsconfig.app.json`). |
| `pnpm test`              | Executa toda a suíte de testes unitários e de integração (Vitest).          |
| `pnpm run audit:spoiler` | Verifica `src/`, `public/` e `dist/` contra vazamento de termos selados.    |
| `pnpm build`             | Compila TypeScript e gera o bundle otimizado em `dist/`.                    |
| `pnpm preview`           | Serve localmente o build de produção gerado em `dist/`.                     |

---

## Deploy na Vercel

O repositório já inclui [`vercel.json`](./vercel.json) configurado com:

- **Build Command:** `pnpm run audit:spoiler && pnpm build` (bloqueia o deploy se a auditoria anti-spoiler falhar).
- **Output Directory:** `dist`
- **Headers HTTP de Segurança:** `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy`.
- **Cache Imutável:** `Cache-Control: public, max-age=31536000, immutable` para `/assets/*`.

---

## Segurança e Anti-Spoiler

- Política completa de segurança e reporte responsável: consulte [`SECURITY.md`](./SECURITY.md).
- Conteúdo privado do Mestre (notas de campanha, segredos de arco e ativos brutos) **nunca** é versionado neste repositório.

---

## Contribuição e Conduta

Este é um projeto **proprietário** mantido para a campanha _Sob o Eclipse_.

- Leia [`CONTRIBUTING.md`](./CONTRIBUTING.md) para entender o escopo de contribuições autorizadas e o checklist obrigatório de validação.
- Toda interação neste repositório segue o [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md).

---

## Licença e Propriedade Intelectual

**Copyright © 2026 SoftMissT · Sob o Eclipse (일식 아래 · 日蝕). Todos os direitos reservados.**

O código-fonte, design, regras de sistema, textos narrativos, personagens, ilustrações, modelos 3D e demais ativos digitais presentes neste projeto são **proprietários** e **não** são open-source. É estritamente proibido copiar, modificar, bifurcar (fork), redistribuir, sublicenciar ou reutilizar qualquer parte deste repositório sem autorização prévia e expressa por escrito do autor.

Consulte o arquivo [`LICENSE`](./LICENSE) para os termos completos.
