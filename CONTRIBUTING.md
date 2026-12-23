# Diretrizes de Contribuição · Sob o Eclipse

> **Aviso de Propriedade Intelectual:** Este repositório é **proprietário** ([All Rights Reserved](./LICENSE)). Não é um projeto open-source e **não aceita forks, redistribuições ou contribuições externas não autorizadas**. As regras abaixo aplicam-se exclusivamente a colaboradores convidados e autorizados pelo mantenedor (`SoftMissT`).

---

## Como Participar (Colaboradores Autorizados)

1. **Reporte de bugs ou ajustes:** Abra uma Issue utilizando o template adequado em `.github/ISSUE_TEMPLATE/`.
2. **Alterações de código:** Crie uma branch descritiva a partir de `main` (ex.: `fix/dice-tray-lighting`, `feat/arsenal-model`) e abra um Pull Request preenchido com o template padrão.
3. **Dúvidas de regra ou lore:** Alinhe diretamente com o Mestre antes de alterar textos de sistema ou liberar qualquer módulo.

---

## Regras Inegociáveis do Projeto

1. **Anti-Spoiler (Regra Absoluta):**
   - Nunca inclua conteúdo privado do Mestre, rascunhos não liberados ou termos selados em `src/`, `public/` ou commits.
   - A liberação definitiva de módulos ocorre exclusivamente em `src/config/gmReleaseConfig.ts`.
2. **Gerenciador de Pacotes:**
   - Utilize sempre `pnpm` (`pnpm@11.24.0`). Não faça commit de `package-lock.json` ou `yarn.lock`.
3. **Ativos Visuais:**
   - Não adicione artes não aprovadas nem arquivos binários pesados sem otimização (preferir `.webp` para imagens públicas).
4. **Performance & Acessibilidade:**
   - Respeite o modo sem aceleração de hardware (`data-hw-accel="false"`), contraste adequado e navegação por teclado.

---

## Checklist Obrigatório Antes do Pull Request

Todos os comandos abaixo devem passar com **zero erros** antes de enviar alterações:

```bash
pnpm run typecheck      # Verificação estrita de tipos (tsconfig.app.json)
pnpm test               # Suíte completa de testes (Vitest)
pnpm run audit:spoiler  # Auditoria anti-spoiler
pnpm build              # Build de produção em dist/
```

---

## Convenção de Commits

Utilize [Conventional Commits](https://www.conventionalcommits.org/pt-br/) com mensagens claras e objetivas:

- `feat:` nova funcionalidade ou módulo liberado
- `fix:` correção de bug ou regressão visual
- `docs:` atualização de documentação (`README.md`, `SECURITY.md`, etc.)
- `refactor:` melhoria interna sem alteração de comportamento
- `perf:` otimização de bundle, carregamento ou renderização
- `test:` adição ou ajuste de testes
- `chore:` manutenção de build, dependências ou configuração

---

## Código de Conduta

Toda colaboração está sujeita ao [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md).
