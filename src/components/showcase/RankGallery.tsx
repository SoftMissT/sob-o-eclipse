import { useState, type KeyboardEvent } from 'react';
import type { SpecializationRule } from '../../types/system';
import { INK_FOCUS, INK_MUTED, nextTabIndex } from './posterKit';

interface RankGalleryProps {
    spec: SpecializationRule;
    accent: string;
    /** Arte da classe; cada tile mostra um recorte diferente dela. */
    imageSrc?: string;
    imageBroken: boolean;
    labelledBy: string;
}

/** Faixa da arte mostrada em cada tile (cabeça, tronco, mãos, pernas...). */
const CROP_Y = ['10%', '32%', '54%', '76%', '20%'];

/**
 * Ranks C–SS como a grade de miniaturas "MY GALLERY" da Ref. PGR:
 * 2 colunas de tiles largos; o último ocupa a linha inteira quando sobra.
 * Tablist com setas, Home e End; o painel do rank ativo fica embaixo.
 */
export function RankGallery({ spec, accent, imageSrc, imageBroken, labelledBy }: RankGalleryProps) {
    const [selected, setSelected] = useState(0);
    const ranks = spec.ranks;
    const active = ranks[selected] ?? ranks[0];
    if (!active) return null;

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const next = nextTabIndex(event.key, selected, ranks.length);
        if (next === null) return;
        event.preventDefault();
        setSelected(next);
        event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
    };

    const showArt = Boolean(imageSrc) && !imageBroken;

    return (
        <div className="mt-3 space-y-4">
            <div
                role="tablist"
                aria-labelledby={labelledBy}
                onKeyDown={onKeyDown}
                className="grid grid-cols-2 gap-2"
            >
                {ranks.map((r, i) => {
                    const isActive = i === selected;
                    const spansRow = i === ranks.length - 1 && ranks.length % 2 === 1;
                    return (
                        <button
                            key={r.rank}
                            type="button"
                            role="tab"
                            id={`rank-tab-${r.rank}`}
                            aria-selected={isActive}
                            aria-controls="rank-panel"
                            tabIndex={isActive ? 0 : -1}
                            onClick={() => setSelected(i)}
                            className={`group relative h-17 sm:h-19.5 overflow-hidden bg-[#121014] text-left transition-opacity ${
                                spansRow ? 'col-span-2' : ''
                            } ${isActive ? '' : 'opacity-75 hover:opacity-100'} ${INK_FOCUS}`}
                        >
                            {showArt && (
                                <img
                                    src={imageSrc}
                                    alt=""
                                    aria-hidden="true"
                                    loading="lazy"
                                    decoding="async"
                                    draggable={false}
                                    className="absolute inset-0 h-full w-full object-cover"
                                    style={{ objectPosition: `50% ${CROP_Y[i % CROP_Y.length]}` }}
                                />
                            )}
                            {/* Véu de tinta: mantém o texto branco em AA sobre qualquer recorte. */}
                            <span
                                aria-hidden="true"
                                className="absolute inset-0"
                                style={{
                                    background:
                                        'linear-gradient(90deg, rgba(18,16,20,0.86) 0%, rgba(18,16,20,0.6) 100%)',
                                }}
                            />
                            <span
                                aria-hidden="true"
                                className="absolute inset-x-0 top-0 h-1"
                                style={{ backgroundColor: isActive ? accent : 'transparent' }}
                            />
                            <span className="relative flex h-full items-center gap-3 px-3">
                                <span className="font-sans text-2xl sm:text-3xl font-bold leading-none text-white">
                                    {r.rank}
                                </span>
                                <span className="min-w-0 font-mono text-[10px] uppercase tracking-wider leading-snug text-white line-clamp-2">
                                    {r.title}
                                </span>
                            </span>
                        </button>
                    );
                })}
            </div>

            <div
                id="rank-panel"
                role="tabpanel"
                aria-labelledby={`rank-tab-${active.rank}`}
                tabIndex={0}
                className={`border-l-[3px] pl-4 space-y-1 ${INK_FOCUS}`}
                style={{ borderColor: accent }}
            >
                <p
                    className="font-mono text-[11px] uppercase tracking-[0.2em]"
                    style={{ color: INK_MUTED }}
                >
                    Rank {active.rank}
                    {active.title ? ` · ${active.title}` : ''}
                </p>
                <p className="text-sm leading-relaxed text-[#ECEAE4]">{active.description}</p>
            </div>
        </div>
    );
}
