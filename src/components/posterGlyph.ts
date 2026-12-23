/**
 * Glifo de pôster das entidades (Classes, Origens, Metais).
 * Ocupa o slot de arte enquanto `public/banners/` não tem ilustração e
 * vira marca d'água atrás da figura quando ela carrega.
 * Regra do projeto: hanja sempre pareado com o hangul, com lang="ko".
 */
export interface PosterGlyph {
    hanja: string;
    hangul: string;
}

export type PosterGlyphKind = 'classes' | 'origens' | 'metais';

// TODO(human): escolha o par hanja · hangul de cada entidade (ex.: 'mestre-de-batalha': { hanja: '…', hangul: '…' }).
export const ENTITY_GLYPHS: Readonly<Record<string, PosterGlyph>> = {};

const DEFAULT_GLYPHS: Readonly<Record<PosterGlyphKind, PosterGlyph>> = {
    classes: { hanja: '階級', hangul: '계급' },
    origens: { hanja: '起源', hangul: '기원' },
    metais: { hanja: '金屬', hangul: '금속' },
};

export function posterGlyph(id: string, kind: PosterGlyphKind): PosterGlyph {
    return ENTITY_GLYPHS[id] ?? DEFAULT_GLYPHS[kind];
}

function channel(c: number): number {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
    const h = hex.replace('#', '');
    const full =
        h.length === 3
            ? h
                  .split('')
                  .map((ch) => ch + ch)
                  .join('')
            : h.slice(0, 6);
    const n = Number.parseInt(full, 16);
    if (Number.isNaN(n)) return 0;
    return (
        0.2126 * channel((n >> 16) & 255) +
        0.7152 * channel((n >> 8) & 255) +
        0.0722 * channel(n & 255)
    );
}

export function contrastRatio(a: string, b: string): number {
    const la = luminance(a);
    const lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Tinta de pôster usada sobre papel. */
export const POSTER_INK = '#121014';
/** Papel de pôster (fundo claro das páginas dedicadas). */
export const POSTER_PAPER = '#F3EFE7';

/** Escolhe tinta escura ou branco para texto sobre `hex`, pela maior razão de contraste (WCAG). */
export function readableOn(hex: string): string {
    return contrastRatio(hex, POSTER_INK) >= contrastRatio(hex, '#FFFFFF') ? POSTER_INK : '#FFFFFF';
}
