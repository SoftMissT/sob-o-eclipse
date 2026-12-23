import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import type { PosterGlyphKind } from './posterGlyph';
import type { ShowcaseBannerItem, ShowcaseDetailsSurface } from './showcase/deckTypes';
import { SeasonCard } from './showcase/SeasonCard';
import { SeasonRoster } from './showcase/SeasonRoster';
import { useBrokenImages } from './showcase/posterKit';

export type {
    ShowcaseBannerItem,
    ShowcaseBannerStat,
    ShowcaseDetailsSurface,
} from './showcase/deckTypes';

export interface ShowcaseBannerDeckProps<T extends ShowcaseBannerItem> {
    items: readonly T[];
    activeId: string;
    onSelect: (id: string) => void;
    ariaLabel: string;
    categoryLabel: string;
    renderDetails: (item: T) => ReactNode;
    /** Glifo (hanja · hangul) usado só como fallback quando o item não tem arte ou ela falha. */
    glyphKind?: PosterGlyphKind;
    /** Fundo dos detalhes: `paper` (já estilizados para papel) ou `ink` (padrão, conteúdo escuro). */
    detailsSurface?: ShowcaseDetailsSurface;
}

const ARROW =
    'min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-[2px] border border-[#1E2434] text-[#CBD5E1] hover:border-[#DC2626] hover:text-[#ECEAE4] transition-colors';

/**
 * Deck de banners do capítulo #/sistema (Ref. Season II): o card do item ativo abre
 * em tela cheia logo de início (sem clique para revelar), seguido do bloco roster
 * com o título grande. As abas de Oni (e o lacre) ficam em RulesSectionView.
 */
export function ShowcaseBannerDeck<T extends ShowcaseBannerItem>({
    items,
    activeId,
    onSelect,
    ariaLabel,
    categoryLabel,
    renderDetails,
    glyphKind,
    detailsSurface = 'ink',
}: ShowcaseBannerDeckProps<T>) {
    const { isBroken, markBroken } = useBrokenImages();
    const cardRef = useRef<HTMLElement>(null);

    const activeIndex = Math.max(
        0,
        items.findIndex((item) => item.id === activeId)
    );
    const activeItem = items[activeIndex] ?? items[0];
    if (!activeItem) return null;

    const total = items.length;
    const step = (delta: number) => onSelect(items[(activeIndex + delta + total) % total].id);

    /** Clique no roster (que fica abaixo do card): troca e traz o card de volta à vista. */
    const selectFromRoster = (id: string, viaPointer: boolean) => {
        onSelect(id);
        const card = cardRef.current;
        if (!viaPointer || !card || card.getBoundingClientRect().top >= 0) return;
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        card.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    };

    return (
        <div className="space-y-4">
            {/* Barra superior: categoria + setas */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C69C4D]">
                    {categoryLabel}
                </span>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => step(-1)}
                        aria-label="Item anterior"
                        className={ARROW}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => step(1)}
                        aria-label="Próximo item"
                        className={ARROW}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>
            </div>

            <div>
                <SeasonCard
                    ref={cardRef}
                    item={activeItem}
                    index={activeIndex}
                    total={total}
                    categoryLabel={categoryLabel}
                    glyphKind={glyphKind}
                    broken={isBroken(activeItem.bannerImage)}
                    onBroken={markBroken}
                    details={renderDetails(activeItem)}
                    detailsSurface={detailsSurface}
                />
                <SeasonRoster
                    items={items}
                    activeIndex={activeIndex}
                    onSelect={selectFromRoster}
                    ariaLabel={ariaLabel}
                    categoryLabel={categoryLabel}
                    glyphKind={glyphKind}
                    isBroken={isBroken}
                    markBroken={markBroken}
                />
            </div>
        </div>
    );
}
