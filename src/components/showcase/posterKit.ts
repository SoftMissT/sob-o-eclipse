import { useState } from 'react';

/**
 * Peças compartilhadas pelos pôsteres de Classe (Ref. PGR), Origem (Ref. Haozai),
 * deck do Sistema (Ref. Season II) e painel selado de Onis (Ref. Demon Oni).
 */

export function pad2(n: number): string {
    return String(n).padStart(2, '0');
}

/** Texto secundário sobre o fundo escuro (AA: ~7:1). */
export const INK_SOFT = '#9CA3B4';
/** Texto terciário sobre o fundo escuro. */
export const INK_MUTED = '#9CA3B4';
/** Fundo escuro do deck (--surface-card). Texto pequeno nele usa #9CA3B4 (~7:1). */
export const SEASON_PAPER = '#0A0D14';
/** Accent padrão quando o dado não traz `accentHex`. */
export const FALLBACK_ACCENT = '#DC2626';

/**
 * Título longo quebra só entre palavras, com linhas equilibradas.
 * Corrige "RESPIRAÇÕ/ES": nada de `break-words` nem `hyphens-auto`.
 */
export const TITLE_WRAP = 'break-normal hyphens-manual text-balance';

/** Foco visível claro (o anel carmesim global some no accent). */
export const INK_FOCUS =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECEAE4]';

/** Sangra para fora do contêiner do capítulo e ocupa a largura da janela. */
export const FULL_BLEED = 'relative left-1/2 w-screen max-w-none -translate-x-1/2';

/** Sombra leve para a figura recortada sobre o fundo. */
export const FIGURE_SHADOW = 'drop-shadow(0 18px 22px rgba(18, 16, 20, 0.22))';

/**
 * Imagens que falharam ao carregar. A figura aparece direto (sem esperar o load);
 * só o `onError` troca a arte pelo fallback.
 */
export function useBrokenImages() {
    const [broken, setBroken] = useState<Record<string, true>>({});
    const isBroken = (src?: string) => Boolean(src && broken[src]);
    const markBroken = (src: string) =>
        setBroken((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
    return { isBroken, markBroken };
}

/** Teclas de navegação de um tablist: devolve o próximo índice ou null. */
export function nextTabIndex(key: string, current: number, count: number): number | null {
    if (key === 'ArrowRight' || key === 'ArrowDown') return (current + 1) % count;
    if (key === 'ArrowLeft' || key === 'ArrowUp') return (current - 1 + count) % count;
    if (key === 'Home') return 0;
    if (key === 'End') return count - 1;
    return null;
}
