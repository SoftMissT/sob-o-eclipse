import type { CSSProperties, ReactNode } from 'react';
import { PosterGlyphMark } from '../PosterGlyphMark';
import { posterGlyph, type PosterGlyphKind } from '../posterGlyph';

interface PosterFigureProps {
    src?: string;
    alt: string;
    broken: boolean;
    onBroken: (src: string) => void;
    /** O que aparece sem arte ou quando a imagem falha. */
    fallback: ReactNode;
    className?: string;
    style?: CSSProperties;
    loading?: 'eager' | 'lazy';
}

/**
 * Figura do pôster desenhada direto sobre o papel (arte recortada, sem máscara).
 * Sem `src` ou depois do `onError`, mostra o fallback.
 */
export function PosterFigure({
    src,
    alt,
    broken,
    onBroken,
    fallback,
    className = '',
    style,
    loading = 'eager',
}: PosterFigureProps) {
    if (!src || broken) return <>{fallback}</>;
    return (
        <img
            src={src}
            alt={alt}
            loading={loading}
            decoding="async"
            draggable={false}
            onError={() => onBroken(src)}
            className={className}
            style={style}
        />
    );
}

interface FigureFallbackProps {
    /** Com tipo de glifo (ex.: metais), mostra hanja · hangul; sem ele, o número. */
    glyphKind?: PosterGlyphKind;
    entityId: string;
    number: string;
    color: string;
    className?: string;
    vertical?: boolean;
}

/** Fallback da figura: glifo de pôster (só metais ou imagem quebrada) ou número grande. */
export function FigureFallback({
    glyphKind,
    entityId,
    number,
    color,
    className = '',
    vertical = false,
}: FigureFallbackProps) {
    if (glyphKind) {
        return (
            <PosterGlyphMark
                glyph={posterGlyph(entityId, glyphKind)}
                vertical={vertical}
                className={className}
                style={{ color }}
            />
        );
    }
    return (
        <span
            aria-hidden="true"
            className={`font-sans font-bold leading-none tabular-nums select-none ${className}`}
            style={{ color }}
        >
            {number}
        </span>
    );
}
