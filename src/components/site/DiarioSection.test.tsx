import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GM_RELEASE_CONFIG } from '../../config/gmReleaseConfig';
import { applyGmPreviewOverrides } from '../../utils/contentStore';
import { DiarioSection, SessionDiary } from './DiarioSection';

describe('Sessões (#sessoes)', () => {
    it('mostra o estado vazio quando ainda não há sessões publicadas', () => {
        const html = renderToStaticMarkup(<SessionDiary sessions={[]} />);

        expect(html).toContain('Sem relatos publicados');
        expect(html).not.toContain('<ol');
        expect(html).not.toContain('<details');
    });

    it('exibe o relato recente primeiro e só mostra materiais de sessões que os incluem', () => {
        const html = renderToStaticMarkup(
            <SessionDiary
                sessions={[
                    {
                        id: 'fixture-1',
                        date: '2026-11-13',
                        title: 'Sessão antiga',
                        summary: 'Resumo de teste.',
                    },
                    {
                        id: 'fixture-2',
                        date: '2026-11-28',
                        title: 'Sessão recente',
                        summary: 'Relato de teste.',
                        cover: { file: 'mesa/fixture.webp', alt: 'Capa de teste' },
                        materials: [
                            { title: 'Documento de teste', text: 'Conteúdo para a fixture.' },
                        ],
                    },
                ]}
            />
        );

        expect(html).not.toContain('Sem relatos publicados');
        expect(html.indexOf('Sessão recente')).toBeLessThan(html.indexOf('Sessão antiga'));
        expect(html).toMatch(/datetime="2026-11-28"/i);
        expect(html).toContain('alt="Capa de teste"');
        expect(html).toMatch(/<details><summary>Documento de teste<\/summary>/);
        expect(html.match(/Materiais revelados/g)).toHaveLength(1);
    });

    it('a seção é a âncora #sessoes em papel, sem anunciar as crônicas seladas', () => {
        const html = renderToStaticMarkup(
            <DiarioSection
                sessions={[]}
                modules={applyGmPreviewOverrides(GM_RELEASE_CONFIG, { chronicles: false })}
                onOpenChapter={() => {}}
            />
        );

        expect(html).toMatch(/<section id="sessoes"[^>]*data-theme="paper"/);
        expect(html).toContain('Dossiê · 05');
        expect(html).not.toContain('Registro selado pelo Mestre');
        expect(html).not.toContain('Crônicas &amp; Sessões');
        // A página pública de Sessões continua: relatos e o recorte ilustrado da Sessão 07.
        expect(html).toContain('Sem relatos publicados');
        expect(html).toContain('foundry/sessoes/ses-07.jpg');
    });

    it('liberadas pelo Mestre, as crônicas voltam como registro com link para o Sistema', () => {
        const html = renderToStaticMarkup(
            <DiarioSection
                sessions={[]}
                modules={applyGmPreviewOverrides(GM_RELEASE_CONFIG, { chronicles: true })}
                onOpenChapter={() => {}}
            />
        );

        expect(html).toContain('Crônicas &amp; Sessões');
        expect(html).toContain('Registro liberado');
        expect(html).toContain('Abrir no Sistema');
    });
});
