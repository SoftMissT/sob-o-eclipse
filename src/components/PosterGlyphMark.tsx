import type { CSSProperties } from 'react';
import type { PosterGlyph } from './posterGlyph';

interface PosterGlyphMarkProps {
    glyph: PosterGlyph;
    className?: string;
    style?: CSSProperties;
    /** Tipografia vertical (Ref. Haozai / Season II). */
    vertical?: boolean;
}

/**
 * Glifo gigante de pôster: hanja com a leitura em hangul no <rt>.
 * O <rt> fica sem atributos para o hangul sair logo depois do hanja no HTML;
 * o estilo vem do pai via seletor `[&_rt]`.
 */
export function PosterGlyphMark({
    glyph,
    className = '',
    style,
    vertical = false,
}: PosterGlyphMarkProps) {
    return (
        <span
            lang="ko"
            aria-hidden="true"
            className={`font-hanja font-bold leading-none select-none whitespace-nowrap [&_rt]:text-[0.13em] [&_rt]:font-medium [&_rt]:tracking-[0.5em] ${
                vertical ? '[writing-mode:vertical-rl]' : ''
            } ${className}`}
            style={style}
        >
            <ruby>
                {glyph.hanja}
                <rt>{glyph.hangul}</rt>
            </ruby>
        </span>
    );
}
