import type { KeyboardEvent } from 'react';
import type { PosterGlyphKind } from '../posterGlyph';
import type { ShowcaseBannerItem } from './deckTypes';
import { FigureFallback, PosterFigure } from './PosterFigure';
import { CompassWatermark, CornerBrackets } from './PosterOrnaments';
import { SeasonTitleBlock } from './SeasonTitleBlock';
import { FALLBACK_ACCENT, FULL_BLEED, SEASON_PAPER, nextTabIndex, pad2 } from './posterKit';

interface SeasonRosterProps {
    items: readonly ShowcaseBannerItem[];
    activeIndex: number;
    /** `viaPointer` diferencia clique (pode rolar até o card) de teclado (só move o foco). */
    onSelect: (id: string, viaPointer: boolean) => void;
    ariaLabel: string;
    categoryLabel: string;
    glyphKind?: PosterGlyphKind;
    isBroken: (src?: string) => boolean;
    markBroken: (src: string) => void;
}

/**
 * Bloco roster (Ref. Season II): fatias verticais de retrato numa moldura com
 * cantoneiras, ao lado do bloco de título grande. Até 6 itens numa linha;
 * acima disso, 2 linhas com rolagem horizontal contida quando não cabem.
 */
export function SeasonRoster({
    items,
    activeIndex,
    onSelect,
    ariaLabel,
    categoryLabel,
    glyphKind,
    isBroken,
    markBroken,
}: SeasonRosterProps) {
    const total = items.length;
    const single = total <= 6;
    const cols = single ? total : Math.ceil(total / 2);
    const activeAccent = items[activeIndex]?.accentHex ?? FALLBACK_ACCENT;

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const next = nextTabIndex(event.key, activeIndex, total);
        if (next === null) return;
        event.preventDefault();
        onSelect(items[next].id, false);
        event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
    };

    return (
        <div
            className={`${FULL_BLEED} isolate overflow-hidden`}
            style={{ backgroundColor: SEASON_PAPER }}
        >
            <CompassWatermark
                color="#ECEAE408"
                className="pointer-events-none absolute bottom-[-40%] left-[-10%] -z-10 w-[min(48rem,90vw)]"
            />
            <div className="relative mx-auto grid max-w-384 grid-cols-1 gap-10 px-6 py-12 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,24rem)] lg:items-center lg:gap-14 lg:px-16 lg:py-16">
                {/* min-w-0: a grade de fatias rola dentro da moldura sem alargar a coluna. */}
                <div className="relative mx-auto w-full min-w-0 max-w-4xl">
                    <CornerBrackets color="#9CA3B4" />
                    <div className="overflow-x-auto p-2">
                        <div
                            role="tablist"
                            aria-label={ariaLabel}
                            onKeyDown={onKeyDown}
                            className="grid gap-2"
                            style={{
                                gridTemplateColumns: `repeat(${cols}, minmax(${single ? 52 : 44}px, 1fr))`,
                            }}
                        >
                            {items.map((item, idx) => {
                                const isSelected = idx === activeIndex;
                                const accent = item.accentHex ?? FALLBACK_ACCENT;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isSelected}
                                        tabIndex={isSelected ? 0 : -1}
                                        onClick={() => onSelect(item.id, true)}
                                        className={`group relative overflow-hidden text-left transition-opacity ${
                                            single
                                                ? 'h-[clamp(240px,44svh,420px)]'
                                                : 'h-[clamp(150px,22svh,210px)]'
                                        } ${isSelected ? '' : 'opacity-75 hover:opacity-100'} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECEAE4]`}
                                        style={{
                                            backgroundColor: '#121014',
                                            backgroundImage: `linear-gradient(180deg, ${accent}66 0%, #121014 85%)`,
                                            boxShadow: isSelected
                                                ? `0 0 0 2px ${SEASON_PAPER}, 0 0 0 4px #ECEAE4`
                                                : undefined,
                                        }}
                                    >
                                        <PosterFigure
                                            src={item.bannerImage}
                                            alt=""
                                            broken={isBroken(item.bannerImage)}
                                            onBroken={markBroken}
                                            className="absolute inset-0 h-full w-full object-cover object-top"
                                            fallback={
                                                <span className="absolute inset-0 flex items-start justify-center pt-8">
                                                    <FigureFallback
                                                        glyphKind={glyphKind}
                                                        entityId={item.id}
                                                        number={pad2(idx + 1)}
                                                        color="#F3EFE7"
                                                        vertical
                                                        className={`opacity-60 ${single ? 'text-[2.75rem] md:text-[4rem]' : 'text-[1.9rem]'}`}
                                                    />
                                                </span>
                                            }
                                        />
                                        {/* Véu de tinta embaixo: o nome em branco fica em AA. */}
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-0"
                                            style={{
                                                background:
                                                    'linear-gradient(to top, #121014 0%, rgba(18,16,20,0.85) 48%, rgba(18,16,20,0) 80%)',
                                            }}
                                        />
                                        <span className="absolute left-1.5 top-1.5 bg-[#121014] px-1 font-mono text-[10px] tabular-nums text-[#F3EFE7]">
                                            {pad2(idx + 1)}
                                        </span>
                                        <span className="absolute bottom-3 left-1/2 max-h-[52%] -translate-x-1/2 rotate-180 overflow-hidden break-normal font-sans text-[10px] font-bold sm:text-[11px] uppercase leading-tight tracking-wider text-[#F3EFE7] [writing-mode:vertical-rl]">
                                            {item.title}
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-x-0 bottom-0 h-1"
                                            style={{
                                                backgroundColor: isSelected
                                                    ? accent
                                                    : 'transparent',
                                            }}
                                        />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <SeasonTitleBlock
                    categoryLabel={categoryLabel}
                    total={total}
                    accent={activeAccent}
                />
            </div>
        </div>
    );
}
