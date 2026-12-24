import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { CSSProperties, ReactNode, Ref } from 'react';
import { jumpToBlock } from '../../utils/inPageJump';
import type { PosterGlyphKind } from '../posterGlyph';
import type { ShowcaseBannerItem, ShowcaseDetailsSurface } from './deckTypes';
import { EclipseMark } from './EclipseMark';
import { LONG_LINE_CHARS, editorialLine, titleLines } from './heroCopy';
import { FigureFallback, PosterFigure } from './PosterFigure';
import { FALLBACK_ACCENT, FULL_BLEED, pad2 } from './posterKit';
import './season.css';

interface SeasonCardProps {
    item: ShowcaseBannerItem;
    index: number;
    total: number;
    categoryLabel: string;
    glyphKind?: PosterGlyphKind;
    broken: boolean;
    onBroken: (src: string) => void;
    /** Conteúdo de `renderDetails` de quem chama, já renderizado. */
    details: ReactNode;
    detailsSurface: ShowcaseDetailsSurface;
    ref?: Ref<HTMLElement>;
}

/**
 * Só o nome que passaria da coluna do título (x 68,5–97%) reduz a fonte; os demais
 * mantêm o tamanho do CSS. Mede cada linha contra a largura do próprio título
 * (corrige RESPIRAÇÃO / CHAMAS sem depender da borda da janela).
 */
function fitTitle(el: HTMLHeadingElement | null) {
    if (!el) return;
    const fit = () => {
        el.style.fontSize = '';
        const room = el.clientWidth;
        const widest = Math.max(0, ...Array.from(el.children, (line) => line.scrollWidth));
        if (room > 0 && widest > room) {
            el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * room) / widest}px`;
        }
    };
    fit();
    void document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
}

/**
 * Hero do item ativo (Ref. R3 Season II, briefing YAKUDŌ §2) no estilo sombrio do site.
 * Palco 16:9: chão escuro granulado, tinta que sangra pela esquerda e pela base, disco
 * carmim do eclipse centrado em x 42% / y 33%, figura em x 5–77%, título a partir de
 * x 68,5% / y 9%, chamada editorial em x 73% / y 45% e índice no canto inferior esquerdo.
 * A ficha (atributos, resumo e textos completos) vem em fluxo normal abaixo do palco.
 */
export function SeasonCard({
    item,
    index,
    total,
    categoryLabel,
    glyphKind,
    broken,
    onBroken,
    details,
    detailsSurface,
    ref,
}: SeasonCardProps) {
    const accent = item.accentHex ?? FALLBACK_ACCENT;
    const head = categoryLabel.split(' · ')[0];
    const titleId = `season-card-title-${item.id}`;
    const detailsId = `habilidades-${item.id}`;
    const line = editorialLine(item);

    return (
        <section
            ref={ref}
            aria-labelledby={titleId}
            className={`${FULL_BLEED} sis-hero scroll-mt-(--site-header-h)`}
            style={{ '--sis-accent': accent } as CSSProperties}
        >
            <div className="sis-hero-band">
                <div className="sis-hero-stage">
                    {/* De trás para a frente: chão, marca, tinta, coroa, disco, filete, marcas */}
                    <div
                        aria-hidden="true"
                        className="sis-hero-ground"
                    />
                    <EclipseMark
                        variant="rings"
                        className="sis-hero-watermark"
                    />
                    <div
                        aria-hidden="true"
                        className="sis-hero-ink"
                    />
                    <div
                        aria-hidden="true"
                        className="sis-hero-corona"
                    />
                    <div
                        aria-hidden="true"
                        className="sis-hero-disc"
                    />
                    <div
                        aria-hidden="true"
                        className="sis-hero-ring"
                    />
                    <EclipseMark className="sis-hero-emblem" />
                    <span
                        aria-hidden="true"
                        className="sis-hero-dots"
                    >
                        <span />
                        <span />
                        <span />
                        <span />
                    </span>
                    <span
                        aria-hidden="true"
                        className="sis-hero-checker"
                    />

                    <div className="sis-hero-figure">
                        <PosterFigure
                            src={item.bannerImage}
                            alt={item.title}
                            broken={broken}
                            onBroken={onBroken}
                            fallback={
                                <FigureFallback
                                    glyphKind={glyphKind}
                                    entityId={item.id}
                                    number={pad2(index + 1)}
                                    color="var(--sis-bone)"
                                    className="sis-hero-fallback"
                                />
                            }
                        />
                    </div>

                    {/* Título: microtítulo, nome em duas linhas, tarja do subtítulo e filete */}
                    <header className="sis-hero-title">
                        <p className="sis-hero-micro">
                            {head}
                            {item.badge ? ` · ${item.badge}` : ''}
                        </p>
                        <h3
                            key={item.title}
                            id={titleId}
                            className="sis-hero-name"
                            ref={fitTitle}
                        >
                            {titleLines(item.title).map((part) => (
                                <span key={part}>{part}</span>
                            ))}
                        </h3>
                        {item.epithet && <p className="sis-hero-bar">{item.epithet}</p>}
                        <div
                            aria-hidden="true"
                            className="sis-hero-filete"
                        >
                            <span className="sis-hero-title-dots">
                                <span />
                                <span />
                                <span />
                                <span />
                            </span>
                        </div>
                    </header>

                    {/* Chamada editorial e passagem para a ficha */}
                    <div
                        className="sis-hero-info"
                        data-length={line.length > LONG_LINE_CHARS ? 'long' : undefined}
                    >
                        <p className="sis-hero-line">{line}</p>
                        <div className="flex flex-wrap items-center gap-2">
                            <a
                                href={`#${detailsId}`}
                                onClick={(event) => jumpToBlock(event, detailsId)}
                                className="sis-hero-cta"
                            >
                                Ver habilidades
                                <ArrowDown
                                    aria-hidden="true"
                                    className="h-4 w-4"
                                />
                            </a>
                            {item.pageHref && (
                                <a
                                    href={item.pageHref}
                                    className="sis-hero-cta"
                                >
                                    Página completa
                                    <ArrowUpRight
                                        aria-hidden="true"
                                        className="h-4 w-4"
                                    />
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Índice tipográfico discreto, sobre a tinta (substitui o carimbo vertical) */}
                    <p className="sis-hero-index">
                        <span className="sis-hero-index-count">
                            {pad2(index + 1)}
                            <span className="sis-hero-index-total"> / {pad2(total)}</span>
                        </span>
                        <span className="sis-hero-index-label">{head}</span>
                    </p>
                </div>
            </div>

            {/* Ficha em fluxo normal: atributos primeiro, resumo preservado, textos completos */}
            <div className="sis-sheet">
                <div className="sis-sheet-inner">
                    {item.stats && item.stats.length > 0 && (
                        <div className="sis-sheet-row sis-sheet-row-full">
                            <dl className="sis-sheet-stats">
                                {item.stats.map((st) => (
                                    <div
                                        key={st.label}
                                        className="min-w-0"
                                    >
                                        <dt>{st.label}</dt>
                                        <dd>{st.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    )}

                    <div className="sis-sheet-row">
                        <p className="sis-sheet-label">Resumo</p>
                        <p className="sis-sheet-lead">{item.summary}</p>
                    </div>

                    {/* Alvo do "Ver habilidades": focável por script, fora da ordem de Tab */}
                    <div
                        id={detailsId}
                        tabIndex={-1}
                        className="sis-sheet-details"
                        data-surface={detailsSurface}
                    >
                        {details}
                    </div>
                </div>
            </div>
        </section>
    );
}
