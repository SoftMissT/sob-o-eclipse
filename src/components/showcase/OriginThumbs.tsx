import type { OriginRule } from '../../types/system';
import { INK_FOCUS, INK_MUTED, pad2, useBrokenImages } from './posterKit';

interface OriginThumbsProps {
    origins: readonly OriginRule[];
    currentId: string;
    accent: string;
    className?: string;
}

/** Miniaturas das origens embaixo à esquerda (Ref. Haozai); a atual fica marcada. */
export function OriginThumbs({ origins, currentId, accent, className = '' }: OriginThumbsProps) {
    const { isBroken, markBroken } = useBrokenImages();

    return (
        <nav
            aria-label="Todas as origens"
            className={className}
        >
            <p
                className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em]"
                style={{ color: INK_MUTED }}
            >
                Outras origens
            </p>
            <ul className="grid grid-cols-6 gap-1.5">
                {origins.map((o, i) => {
                    const isCurrent = o.id === currentId;
                    const src = o.bannerImage;
                    return (
                        <li key={o.id}>
                            <a
                                href={`#/sistema/origens/${o.id}`}
                                aria-current={isCurrent ? 'page' : undefined}
                                className={`relative flex aspect-3/4 items-end overflow-hidden bg-[#121014] transition-opacity ${
                                    isCurrent ? '' : 'opacity-80 hover:opacity-100'
                                } ${INK_FOCUS}`}
                                style={
                                    isCurrent
                                        ? { boxShadow: `0 0 0 2px #F3EFE7, 0 0 0 4px ${accent}` }
                                        : undefined
                                }
                            >
                                {src && !isBroken(src) ? (
                                    <img
                                        src={src}
                                        alt={o.name}
                                        loading="lazy"
                                        decoding="async"
                                        draggable={false}
                                        onError={() => markBroken(src)}
                                        className="absolute inset-0 h-full w-full object-cover object-top"
                                    />
                                ) : (
                                    <span className="relative w-full p-1 text-center font-mono text-[10px] text-[#F3EFE7]">
                                        {pad2(i + 1)}
                                        <span className="sr-only"> {o.name}</span>
                                    </span>
                                )}
                            </a>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
