import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { loadLocalSealedTerms } from '../test-utils/sealedTerms';
import { buildMergedCatalog } from '../utils/contentStore';
import { EntityShowcasePage } from './EntityShowcasePage';
import { parseSistemaSubRoute } from './site/route';

const catalog = buildMergedCatalog(null);
const noop = () => {};

function render(kind: 'classes' | 'origens', entityId: string) {
    return renderToStaticMarkup(
        <EntityShowcasePage
            kind={kind}
            entityId={entityId}
            catalog={catalog}
            onBackToSistema={noop}
            onOpenBuildLab={noop}
        />
    );
}

function expectNoSealedTerms(html: string) {
    for (const term of loadLocalSealedTerms()) {
        expect(html.toLowerCase()).not.toContain(term.toLowerCase());
    }
}

describe('páginas dedicadas abrem de uma vez, sem clique para revelar conteúdo', () => {
    it('#/sistema/classes e #/sistema/origens sem id abrem a primeira entidade', () => {
        expect(parseSistemaSubRoute('#/sistema/classes')).toEqual({
            subKind: 'classes',
            subId: null,
        });
        expect(parseSistemaSubRoute('#/sistema/origens')).toEqual({
            subKind: 'origens',
            subId: null,
        });
        expect(parseSistemaSubRoute('#/sistema')).toEqual({ subKind: null, subId: null });

        const html = render('classes', '');
        const first = catalog.specializations[0];
        expect(html).toContain(first.name);
        expect(html).toContain(first.ranks[0].description);
    });

    it('classe: nome, figura, resumo, ações e o rank inicial visíveis; ranks em tablist', () => {
        const spec = catalog.specializations.find((s) => s.id === 'usuario-de-duas-respiracoes')!;
        const html = render('classes', spec.id);

        expect(html).toContain(`alt="${spec.name}"`);
        expect(html).toContain(spec.summary);
        expect(html).toContain('Testar Build 3D');
        expect(html).toContain('Ver Fichas');
        expect(html).toContain('role="tablist"');
        expect(html).toContain('id="rank-panel"');
        expect(html).toContain(spec.ranks[0].description);
        expect(html).toContain('05/');
        expect(html).not.toContain('hyphens-auto');
        expectNoSealedTerms(html);
    });

    it('origem: resumo e todos os textos de habilidade visíveis de início, PDV/PDR/d12 em texto', () => {
        const origin = catalog.origins.find((o) => o.id === 'artista-marcial')!;
        const html = render('origens', origin.id);

        expect(html).toContain(`alt="${origin.name}"`);
        expect(html).toContain(origin.summary);
        for (const ab of origin.abilities) {
            expect(html).toContain(ab.description);
        }
        expect(html).toContain(`${origin.basePdv} + VIT`);
        expect(html).toContain(`${origin.basePdr} + FDV`);
        expect(html).toContain('grayscale(1)');
        expectNoSealedTerms(html);
    });
});
