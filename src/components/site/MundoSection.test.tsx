import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GM_RELEASE_CONFIG } from '../../config/gmReleaseConfig';
import { TIMELINE_ERAS, TIMELINE_EVENTS } from '../../data/timeline';
import { isNavigableModule } from '../Sidebar';
import { loadLocalSealedTerms } from '../../test-utils/sealedTerms';
import { MundoSection } from './MundoSection';

const modules = GM_RELEASE_CONFIG.filter(isNavigableModule);
const html = renderToStaticMarkup(
    <MundoSection
        modules={modules}
        onOpenChapter={() => {}}
    />
);

describe('MundoSection: timeline de eventos', () => {
    it('renderiza a cronologia com filtros de era e todos os eventos públicos e selados', () => {
        expect(html).toContain('id="mundo"');
        expect(html).toContain('Linha do Tempo de Eventos');
        for (const era of TIMELINE_ERAS) {
            expect(html).toContain(era.label);
        }
        expect(html.match(/class="timeline-item"/g)).toHaveLength(TIMELINE_EVENTS.length);
    });

    it('separa eventos descobertos de marcos ??? selados sem vazar termos proibidos', () => {
        const sealedCount = TIMELINE_EVENTS.filter((e) => !e.discovered).length;
        expect(html.match(/data-discovered="false"/g)).toHaveLength(sealedCount);
        expect(html).toContain('Marco histórico selado');

        for (const forbidden of loadLocalSealedTerms()) {
            expect(html).not.toContain(forbidden);
        }
    });
});
