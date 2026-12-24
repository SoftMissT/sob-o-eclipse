import { ArrowLeft, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { OriginRule } from '../../types/system';
import { readableOn } from '../posterGlyph';
import { OriginAbilityMenu } from './OriginAbilityMenu';
import { OriginThumbs } from './OriginThumbs';
import { FigureFallback, PosterFigure } from './PosterFigure';
import { Crosses, TargetMark } from './PosterOrnaments';
import {
    FALLBACK_ACCENT,
    FIGURE_SHADOW,
    INK_FOCUS,
    INK_MUTED,
    INK_SOFT,
    SEASON_PAPER,
    TITLE_WRAP,
    pad2,
    useBrokenImages,
} from './posterKit';

interface OriginPosterHaozaiProps {
    origin: OriginRule;
    index: number;
    origins: readonly OriginRule[];
    onBack: () => void;
    onOpenBuildLab: () => void;
}

/**
 * Faixa diagonal larga de baixo-esquerda até cima-direita (Ref. Haozai), na altura da janela.
 * Começa depois da coluna de texto da esquerda para não passar por baixo dela.
 */
const BAND_CLIP = 'polygon(30% 100%, 80% 0%, 100% 0%, 100% 32%, 50% 100%)';
/** No mobile a faixa fica contida no palco da figura, longe do texto. */
const BAND_CLIP_STAGE = 'polygon(0% 72%, 100% 26%, 100% 56%, 0% 100%)';
/** Padrão sutil de cantos arredondados do papel. */
const PAPER_PATTERN =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Crect x='12' y='12' width='126' height='126' rx='34' fill='none' stroke='%23ECEAE4' stroke-opacity='0.05' stroke-width='2'/%3E%3C/svg%3E\")";
/** Contorno de papel no nome vertical: mantém o contraste onde ele cruza a faixa. */
const PAPER_HALO = [
    '3px 0',
    '-3px 0',
    '0 3px',
    '0 -3px',
    '2px 2px',
    '-2px -2px',
    '2px -2px',
    '-2px 2px',
]
    .map((o) => `${o} ${SEASON_PAPER}`)
    .join(', ');

/**
 * Página de Origem (#/sistema/origens/:id) = Ref. Haozai, literal: fundo escuro com padrão
 * sutil, faixa diagonal na cor accent, figura em cinza sobre a faixa, nome vertical
 * gigante à direita, menu-lista de habilidades à esquerda, PDV/PDR/d12 em texto
 * pequeno, miniaturas das origens embaixo à esquerda, alvo circular e cruzes.
 */
export function OriginPosterHaozai({
    origin,
    index,
    origins,
    onBack,
    onOpenBuildLab,
}: OriginPosterHaozaiProps) {
    const { isBroken, markBroken } = useBrokenImages();
    const accent = origin.accentHex ?? FALLBACK_ACCENT;
    const total = origins.length;
    const prev = origins[(index - 1 + total) % total];
    const next = origins[(index + 1) % total];
    const stats = [
        { label: 'PDV', value: `${origin.basePdv} + VIT` },
        { label: 'PDR', value: `${origin.basePdr} + FDV` },
        {
            label: origin.factionTrack === 'oni' ? 'd20' : 'd12',
            value: `Nº ${pad2(origin.rollNumber)}`,
        },
    ];

    return (
        <section
            aria-labelledby="entity-page-title"
            className="relative isolate min-h-svh w-full overflow-clip pt-(--site-header-h)"
            style={{ backgroundColor: SEASON_PAPER, color: '#ECEAE4' }}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-20"
                style={{ backgroundImage: PAPER_PATTERN }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-svh opacity-30 lg:block"
                style={{ backgroundColor: accent, clipPath: BAND_CLIP }}
            />

            <div className="relative grid min-h-[calc(100svh-var(--site-header-h))] grid-cols-1 lg:grid-cols-[minmax(15rem,20rem)_minmax(0,1.1fr)_minmax(0,1fr)]">
                {/* Esquerda: título, menu-lista, textos (todos visíveis) e miniaturas.
                    Fundo de papel opaco: a faixa nunca passa por baixo do texto. */}
                <div
                    className="relative z-10 order-3 flex flex-col gap-7 px-5 pb-12 pt-8 sm:px-10 lg:order-1 lg:py-6 lg:pl-12 lg:pr-4"
                    style={{
                        backgroundColor: SEASON_PAPER,
                        backgroundImage: PAPER_PATTERN,
                        backgroundPosition: '0 calc(-1 * var(--site-header-h))',
                    }}
                >
                    <nav
                        aria-label="Origens vizinhas"
                        className="flex items-center justify-between gap-2"
                    >
                        <button
                            type="button"
                            onClick={onBack}
                            className={`inline-flex min-h-10 items-center gap-2 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.12em] hover:underline underline-offset-4 ${INK_FOCUS}`}
                            style={{ color: INK_SOFT }}
                        >
                            <ArrowLeft
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                            {origin.factionTrack === 'oni'
                                ? 'Sistema · Origens de Oni'
                                : 'Sistema · Origens'}
                        </button>
                        <span className="flex items-center">
                            <a
                                href={`#/sistema/origens/${prev.id}`}
                                aria-label={`Origem anterior: ${prev.name}`}
                                className={`inline-flex h-10 w-10 items-center justify-center ${INK_FOCUS}`}
                            >
                                <ChevronLeft
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </a>
                            <a
                                href={`#/sistema/origens/${next.id}`}
                                aria-label={`Próxima origem: ${next.name}`}
                                className={`inline-flex h-10 w-10 items-center justify-center ${INK_FOCUS}`}
                            >
                                <ChevronRight
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </a>
                        </span>
                    </nav>

                    <div>
                        <p className="flex items-center gap-2.5 font-sans text-xl font-bold leading-none">
                            <span
                                aria-hidden="true"
                                className="h-3.5 w-3.5 rounded-full border-[3px]"
                                style={{ borderColor: accent }}
                            />
                            Origem {pad2(index + 1)} / {pad2(total)}
                        </p>
                        <p
                            className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.2em]"
                            style={{ color: INK_MUTED }}
                        >
                            Tabela d12 · Sob o Eclipse
                        </p>
                    </div>

                    <OriginAbilityMenu
                        key={origin.id}
                        origin={origin}
                        accent={accent}
                    />
                    <OriginThumbs
                        origins={origins}
                        currentId={origin.id}
                        accent={accent}
                        className="lg:mt-auto"
                    />
                </div>

                {/* Centro: figura em cinza sobre a faixa */}
                <div className="relative order-1 h-[72svh] min-h-95 lg:order-2 lg:h-auto">
                    {/* Fica presa na altura da janela enquanto os textos da esquerda rolam. */}
                    <div className="relative h-full lg:sticky lg:top-(--site-header-h) lg:h-[calc(100svh-var(--site-header-h))]">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 opacity-30 lg:hidden"
                            style={{ backgroundColor: accent, clipPath: BAND_CLIP_STAGE }}
                        />
                        <Crosses
                            color="#9CA3B4"
                            className="absolute left-5 top-5 z-10 lg:left-[6%] lg:top-[8%]"
                        />
                        <PosterFigure
                            src={origin.bannerImage}
                            alt={origin.name}
                            broken={isBroken(origin.bannerImage)}
                            onBroken={markBroken}
                            className="absolute inset-0 h-full w-full object-contain object-bottom lg:inset-x-[-6%] lg:w-[112%]"
                            style={{ filter: `grayscale(1) ${FIGURE_SHADOW}` }}
                            fallback={
                                <span className="absolute inset-0 flex items-center justify-center">
                                    <FigureFallback
                                        glyphKind="origens"
                                        entityId={origin.id}
                                        number={pad2(index + 1)}
                                        color="#ECEAE4"
                                        className="text-[8rem] sm:text-[11rem]"
                                    />
                                </span>
                            }
                        />
                    </div>
                </div>

                {/* Direita: nome vertical gigante, texto vertical, alvo e bloco de atributos */}
                <div className="relative z-10 order-2 lg:order-3">
                    <div className="relative flex flex-col gap-8 px-5 pt-8 sm:px-10 lg:gap-6 lg:sticky lg:top-(--site-header-h) lg:h-[calc(100svh-var(--site-header-h))] lg:py-6 lg:pl-2 lg:pr-12">
                        <div className="flex flex-col items-start gap-3 lg:flex-row lg:gap-5">
                            <h1
                                id="entity-page-title"
                                className={`font-sans text-[clamp(2.25rem,11vw,3.5rem)] font-bold uppercase leading-[0.95] tracking-[-0.01em] lg:h-fit lg:max-h-[calc(100svh-var(--site-header-h)-17.5rem)] lg:text-[clamp(2.25rem,min(7.5svh,calc((100svh-22rem)/8)),6rem)] lg:leading-[1.02] lg:[writing-mode:vertical-rl] ${TITLE_WRAP}`}
                                style={{ textShadow: PAPER_HALO }}
                            >
                                {origin.name}
                            </h1>
                            {origin.epithet && (
                                <p
                                    className="bg-[#0A0D14] font-mono text-xs uppercase tracking-[0.3em] lg:px-1 lg:py-2 lg:[writing-mode:vertical-rl]"
                                    style={{ color: INK_SOFT }}
                                >
                                    {origin.epithet}
                                </p>
                            )}
                        </div>

                        <TargetMark
                            color={accent}
                            className="absolute right-12 top-[44%] hidden h-16 w-16 lg:block"
                        />

                        {/* Bloco de baixo à direita (Ref. Haozai: rótulo, palavras verticais, etiqueta e barra preta) */}
                        <div className="w-full max-w-[20rem] lg:ml-auto lg:mt-auto lg:bg-[#0A0D14] lg:p-3">
                            <p className="font-sans text-sm font-bold">Atributos base</p>
                            <div className="mt-3 flex items-start gap-4">
                                <span
                                    className="px-1 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] [writing-mode:vertical-rl]"
                                    style={{ backgroundColor: accent, color: readableOn(accent) }}
                                >
                                    Origem
                                </span>
                                <dl className="flex flex-1 flex-wrap gap-x-5 gap-y-3 lg:flex-nowrap">
                                    {stats.map((st) => (
                                        <div
                                            key={st.label}
                                            className="lg:[writing-mode:vertical-rl]"
                                        >
                                            <dt
                                                className="font-mono text-[10px] uppercase tracking-[0.2em]"
                                                style={{ color: INK_MUTED }}
                                            >
                                                {st.label}
                                            </dt>
                                            <dd className="font-sans text-sm font-bold tabular-nums">
                                                {st.value}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                                <Crosses
                                    color={accent}
                                    count={3}
                                    className="hidden rotate-90 lg:block"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={onOpenBuildLab}
                                className={`mt-4 flex min-h-10 w-full items-center justify-center gap-2 bg-[#B91C1C] font-mono text-[11px] font-bold uppercase tracking-widest text-white transition-opacity hover:opacity-85 ${INK_FOCUS}`}
                            >
                                <Play
                                    className="h-3 w-3 fill-current"
                                    aria-hidden="true"
                                />
                                Testar Build 3D
                            </button>
                            <a
                                href="#/fichas"
                                className={`mt-1 inline-flex min-h-8 items-center font-mono text-[10px] uppercase tracking-widest hover:underline underline-offset-4 ${INK_FOCUS}`}
                                style={{ color: INK_SOFT }}
                            >
                                Ver Fichas
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
