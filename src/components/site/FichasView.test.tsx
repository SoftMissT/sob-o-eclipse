import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CHARACTER_CARDS, FACTIONS } from '../../data/characters';
import { loadLocalSealedTerms } from '../../test-utils/sealedTerms';
import { FichasView } from './FichasView';

const html = renderToStaticMarkup(<FichasView />);

describe('FichasView: Arquivo de Personagens 9:16', () => {
    it('renderiza o cabeçalho com hanja coreano pareado e controles do carrossel', () => {
        expect(html).toContain('id="fichas-conteudo"');
        expect(html).toContain('人物');
        expect(html).toContain('인물');
        expect(html).toContain('aria-roledescription="carrossel"');
        expect(html).toContain('aria-label="Card anterior"');
        expect(html).toContain('aria-label="Próximo card"');
    });

    it('renderiza filtros para Todas e para todas as facções públicas', () => {
        expect(html).toContain('role="tablist"');
        expect(html).toContain('Todas');
        for (const faction of FACTIONS) {
            expect(html).toContain(faction.label);
        }
    });

    it('renderiza cards descobertos e cards ??? selados sem vazar termos proibidos', () => {
        const discoveredCount = CHARACTER_CARDS.filter((c) => c.discovered).length;
        const sealedCount = CHARACTER_CARDS.filter((c) => !c.discovered).length;
        expect(html.match(/fichas-card--discovered/g)).toHaveLength(discoveredCount);
        expect(html.match(/fichas-card--sealed/g)).toHaveLength(sealedCount);
        expect(html).toContain('???');
        expect(html).toContain('Registro selado pelo Mestre');

        for (const forbidden of loadLocalSealedTerms()) {
            expect(html).not.toContain(forbidden);
        }
    });
});
