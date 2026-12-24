import { ArrowLeft, Check, Play } from 'lucide-react';
import type { SpecializationRule } from '../../types/system';
import { FigureFallback, PosterFigure } from './PosterFigure';
import { Dots, HexWatermark } from './PosterOrnaments';
import { RankGallery } from './RankGallery';
import {
    FALLBACK_ACCENT,
    FIGURE_SHADOW,
    INK_FOCUS,
    INK_SOFT,
    SEASON_PAPER,
    TITLE_WRAP,
    pad2,
    useBrokenImages,
} from './posterKit';

interface ClassPosterPGRProps {
    spec: SpecializationRule;
    index: number;
    classes: readonly SpecializationRule[];
    onBack: () => void;
    onOpenBuildLab: () => void;
}

const INK = '#ECEAE4';

/**
 * Página de Classe (#/sistema/classes/:id) = Ref. PGR "Punishing", literal:
 * página escura, nav fina no topo, figura grande no centro-esquerda encostada na base,
 * contador "0N/05" com traço à esquerda e, à direita, pontinhos, epíteto, NOME enorme,
 * botões pequenos, rótulo "RANKS ▼" e a grade de miniaturas (ranks).
 * Tinta escura; o accent da classe só onde a referência usa vermelho.
 */
export function ClassPosterPGR({
    spec,
    index,
    classes,
    onBack,
    onOpenBuildLab,
}: ClassPosterPGRProps) {
    const { isBroken, markBroken } = useBrokenImages();
    const accent = spec.accentHex ?? FALLBACK_ACCENT;
    const src = spec.bannerImage;
    const broken = isBroken(src);

    return (
        <section
            aria-labelledby="entity-page-title"
            className="relative isolate min-h-svh w-full overflow-clip pt-(--site-header-h) text-[#ECEAE4]"
            style={{ backgroundColor: SEASON_PAPER }}
        >
            <HexWatermark
                color="#ECEAE408"
                className="pointer-events-none absolute -z-10 left-[10%] top-[10%] hidden h-[82%] w-auto lg:block"
            />

            <div className="relative flex min-h-[calc(100svh-var(--site-header-h))] flex-col">
                {/* Nav fina (Ref. PGR "Help · Originals · Combo · About · Home") */}
                <nav
                    aria-label="Classes"
                    className="relative z-20 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-2 sm:px-10 lg:px-16"
                >
                    <button
                        type="button"
                        onClick={onBack}
                        className={`inline-flex min-h-10 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] hover:underline underline-offset-4 ${INK_FOCUS}`}
                        style={{ color: INK_SOFT }}
                    >
                        <ArrowLeft
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                        />
                        {spec.factionTrack === 'oni'
                            ? 'Sistema · Classes de Oni'
                            : 'Sistema · Classes'}
                    </button>
                    <ul className="flex max-w-full gap-5 overflow-x-auto px-1">
                        {classes.map((c) => {
                            const isCurrent = c.id === spec.id;
                            return (
                                <li
                                    key={c.id}
                                    className="shrink-0"
                                >
                                    <a
                                        href={`#/sistema/classes/${c.id}`}
                                        aria-current={isCurrent ? 'page' : undefined}
                                        className={`relative inline-flex min-h-10 items-center whitespace-nowrap font-sans text-[11px] hover:underline underline-offset-4 ${
                                            isCurrent ? 'font-bold' : 'font-medium'
                                        } ${INK_FOCUS}`}
                                        style={{ color: isCurrent ? INK : INK_SOFT }}
                                    >
                                        {c.name}
                                        {isCurrent && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full"
                                                style={{ backgroundColor: accent }}
                                            />
                                        )}
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="relative grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(21rem,28rem)] xl:grid-cols-[minmax(0,1fr)_minmax(22rem,30rem)]">
                    {/* Palco: contador à esquerda e figura encostada na base; preso na janela
                        quando a coluna da direita é mais alta que a tela. */}
                    <div className="relative">
                        <div className="relative flex flex-col lg:sticky lg:top-(--site-header-h) lg:block lg:h-[calc(100svh-var(--site-header-h)-3.5rem)]">
                            <div className="relative z-10 px-5 pt-1 sm:px-10 lg:absolute lg:left-16 lg:top-[44%] lg:p-0">
                                <span
                                    aria-hidden="true"
                                    className="mb-2 block h-0.5 w-12 bg-[#ECEAE4]"
                                />
                                <p className="font-sans font-bold leading-none">
                                    <span className="sr-only">
                                        Classe {pad2(index + 1)} de {pad2(classes.length)}
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className="text-4xl tabular-nums sm:text-5xl"
                                    >
                                        {pad2(index + 1)}/
                                    </span>
                                    <sup
                                        aria-hidden="true"
                                        className="ml-0.5 text-sm font-medium tabular-nums"
                                        style={{ color: INK_SOFT }}
                                    >
                                        {pad2(classes.length)}
                                    </sup>
                                </p>
                            </div>

                            <div className="relative h-[62svh] min-h-85 lg:absolute lg:inset-y-0 lg:left-[6%] lg:right-0 lg:h-auto">
                                <PosterFigure
                                    src={src}
                                    alt={spec.name}
                                    broken={broken}
                                    onBroken={markBroken}
                                    className="absolute inset-0 h-full w-full object-contain object-bottom"
                                    style={{ filter: FIGURE_SHADOW }}
                                    fallback={
                                        <span className="absolute inset-0 flex items-center justify-center">
                                            <FigureFallback
                                                glyphKind="classes"
                                                entityId={spec.id}
                                                number={pad2(index + 1)}
                                                color={accent}
                                                className="text-[8rem] sm:text-[11rem]"
                                            />
                                        </span>
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    {/* Coluna direita na ordem da referência */}
                    <div className="relative z-10 flex flex-col justify-center px-5 pb-12 pt-8 sm:px-10 lg:py-10 lg:pl-4 lg:pr-16">
                        <div className="@container w-full">
                            <Dots color="#9CA3B4" />
                            <p
                                className="mt-3 font-mono text-[11px] uppercase tracking-[0.22em]"
                                style={{ color: INK_SOFT }}
                            >
                                {spec.epithet ?? 'Especialização'}
                            </p>
                            <h1
                                id="entity-page-title"
                                className={`mt-2 font-sans text-[clamp(2rem,11cqi,4.75rem)] font-bold uppercase leading-[0.95] tracking-[-0.01em] ${TITLE_WRAP}`}
                            >
                                {spec.name}
                            </h1>

                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={onOpenBuildLab}
                                    className={`inline-flex min-h-8 items-center gap-1.5 bg-[#B91C1C] px-3 font-mono text-[10px] font-bold uppercase tracking-widest text-white transition-opacity hover:opacity-85 ${INK_FOCUS}`}
                                >
                                    <Play
                                        className="h-3 w-3 fill-current"
                                        aria-hidden="true"
                                    />
                                    Testar Build 3D
                                </button>
                                <a
                                    href="#/fichas"
                                    className={`inline-flex min-h-8 items-center gap-1.5 border border-[#9CA3B4] px-3 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors hover:bg-[#ECEAE414] ${INK_FOCUS}`}
                                >
                                    <Check
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                    />
                                    Ver Fichas
                                </a>
                            </div>

                            {/* Rótulo-dropdown "MY GALLERY ▼" da referência: só rótulo, não é controle. */}
                            <p
                                id="ranks-label"
                                className="mt-8 inline-flex items-center gap-3 border-[1.5px] border-[#9CA3B4] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em]"
                            >
                                Ranks
                                <span
                                    aria-hidden="true"
                                    className="text-[9px]"
                                >
                                    ▼
                                </span>
                            </p>
                            <RankGallery
                                key={spec.id}
                                spec={spec}
                                accent={accent}
                                imageSrc={src}
                                imageBroken={broken}
                                labelledBy="ranks-label"
                            />

                            {/* Rodapé da coluna (onde a referência põe o copyright): o resumo da classe. */}
                            <p
                                className="mt-6 text-[13px] leading-relaxed"
                                style={{ color: INK_SOFT }}
                            >
                                {spec.summary}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
