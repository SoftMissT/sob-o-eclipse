import type { CSSProperties } from 'react';
import { EclipseMark } from './EclipseMark';
import { FULL_BLEED } from './posterKit';
import './season.css';

interface ChapterHeroStat {
    label: string;
    value: string;
}

interface ChapterHeroBandProps {
    title: string;
    subtitle: string;
    hanja?: string;
    badge?: string;
    accentHex?: string;
    stats?: readonly ChapterHeroStat[];
}

/**
 * Cabeçalho editorial full-bleed para todos os capítulos de #/sistema,
 * compartilhando o mesmo DNA visual de Classes e Origens (season.css):
 * chão escuro granulado, marca d'água do eclipse, hanja monumental e filete de tinta.
 */
export function ChapterHeroBand({
    title,
    subtitle,
    hanja,
    badge,
    accentHex = '#DC2626',
    stats,
}: ChapterHeroBandProps) {
    return (
        <header
            className={`${FULL_BLEED} sis-chapter-hero mb-6`}
            style={{ '--sis-accent': accentHex } as CSSProperties}
        >
            <div
                aria-hidden="true"
                className="sis-chapter-hero-ground"
            />
            <div
                aria-hidden="true"
                className="sis-chapter-hero-glow"
            />
            <EclipseMark
                variant="rings"
                className="sis-chapter-hero-watermark"
            />
            {hanja && (
                <span
                    aria-hidden="true"
                    className="sis-chapter-hero-hanja"
                >
                    {hanja}
                </span>
            )}

            <div className="sis-chapter-hero-inner">
                <div className="sis-chapter-hero-copy">
                    <div className="flex flex-wrap items-center gap-2.5 mb-2">
                        <EclipseMark className="w-4 h-4 text-chapter-bone/80 shrink-0" />
                        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C69C4D]">
                            Sistema · Sob o Eclipse
                        </span>
                        {badge && (
                            <span className="px-2 py-0.5 rounded-xs text-[10px] font-mono uppercase tracking-[0.18em] bg-[#7F1D1D]/45 border border-[#DC2626]/70 text-[#FECACA]">
                                {badge}
                            </span>
                        )}
                    </div>

                    <h1 className="sis-chapter-hero-title text-balance">{title}</h1>

                    <p className="sis-chapter-hero-subtitle">{subtitle}</p>
                </div>

                {stats && stats.length > 0 && (
                    <dl className="sis-chapter-hero-stats">
                        {stats.map((st) => (
                            <div
                                key={st.label}
                                className="min-w-0"
                            >
                                <dt>{st.label}</dt>
                                <dd>{st.value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
            </div>

            <div
                aria-hidden="true"
                className="sis-chapter-hero-rule"
            />
        </header>
    );
}
