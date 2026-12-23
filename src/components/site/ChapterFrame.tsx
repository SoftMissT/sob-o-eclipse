import type { ReactNode } from 'react';
import { getPreviousTheme, getSiteSection, type SiteSectionId } from './sections';

interface ChapterFrameProps {
    id: SiteSectionId;
    lede?: ReactNode;
    children: ReactNode;
}

/**
 * Capítulo: âncora, fundo pelo tema (com emenda em gradiente a partir do
 * capítulo anterior do portal) e cabeçalho "Dossiê · 0N · assunto". O Sistema
 * não tem número e usa o próprio rótulo no lugar.
 * O conteúdo vem cru para que cada seção escolha largura e elementos sticky.
 */
export function ChapterFrame({ id, lede, children }: ChapterFrameProps) {
    const section = getSiteSection(id);
    const titleId = `${id}-titulo`;

    return (
        <section
            id={id}
            className="site-chapter"
            data-theme={section.theme}
            data-from={getPreviousTheme(id) ?? undefined}
            aria-labelledby={titleId}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <header className="site-chapter-head">
                    <p className="site-kicker">
                        <span>{section.number ? `Dossiê · ${section.number}` : section.label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{section.subject}</span>
                    </p>
                    <div className="site-chapter-heading">
                        {/* Hanja sul-coreano com a leitura em hangul por cima. */}
                        <ruby
                            className="site-chapter-hanja"
                            lang="ko"
                            aria-hidden="true"
                        >
                            {section.hanja}
                            <rt>{section.hangul}</rt>
                        </ruby>
                        <h2
                            id={titleId}
                            className="site-chapter-title"
                        >
                            {section.label}
                        </h2>
                    </div>
                    {lede && <p className="site-chapter-lede">{lede}</p>}
                </header>
            </div>
            {children}
            <span
                className="site-chapter-margin"
                aria-hidden="true"
            >
                Sob o Eclipse · {section.number ?? section.label}
            </span>
        </section>
    );
}
