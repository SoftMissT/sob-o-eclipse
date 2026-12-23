import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ORIGINS_DATA } from '../data/origins';
import { SPECIALIZATIONS_DATA } from '../data/specializations';
import { loadLocalSealedTerms } from '../test-utils/sealedTerms';
import { ShowcaseBannerDeck } from './ShowcaseBannerDeck';

describe('ShowcaseBannerDeck: palco cinematográfico de Classes e Origens', () => {
    it('renderiza as 5 classes de Caçador com contador 01/05, sem alternador de linhagem', () => {
        const items = SPECIALIZATIONS_DATA.map((spec) => ({
            id: spec.id,
            title: spec.name,
            epithet: spec.epithet,
            badge: spec.foundryKey,
            summary: spec.summary,
            accentHex: spec.accentHex,
            bannerImage: spec.bannerImage,
        }));

        const html = renderToStaticMarkup(
            <ShowcaseBannerDeck
                items={items}
                activeId={items[0].id}
                onSelect={() => {}}
                ariaLabel="Classes de Exterminador"
                categoryLabel="Classes · Caçadores"
                renderDetails={(item) => <div>{item.title}</div>}
            />
        );

        // As abas de Oni moram em RulesSectionView; o deck não tem mais alternador.
        expect(html).not.toContain('Linhagem de Classes');
        expect(html).toContain('Mestre de Batalha');
        expect(html).toContain('01');
        expect(html).toContain('/ 05');

        for (const term of loadLocalSealedTerms()) {
            expect(html.toLowerCase()).not.toContain(term.toLowerCase());
        }
    });

    it('renderiza todas as 12 origens com metadados de banner e zero termos selados', () => {
        const items = ORIGINS_DATA.map((o) => ({
            id: o.id,
            title: o.name,
            epithet: o.epithet,
            badge: `d12 #${o.rollNumber}`,
            summary: o.summary,
            accentHex: o.accentHex,
            bannerImage: o.bannerImage,
            stats: [
                { label: 'PDV Base', value: `${o.basePdv} + VIT` },
                { label: 'PDR Base', value: `${o.basePdr} + FDV` },
            ],
        }));

        const html = renderToStaticMarkup(
            <ShowcaseBannerDeck
                items={items}
                activeId="artista-marcial"
                onSelect={() => {}}
                ariaLabel="12 Origens"
                categoryLabel="Origens · d12"
                renderDetails={() => <div>Detalhes</div>}
            />
        );

        expect(html).toContain('Artista Marcial');
        expect(html).toContain('O Corpo de Diamante');
        expect(html).toContain('16 + VIT');
        expect(html).toContain('/ 12');

        for (const term of loadLocalSealedTerms()) {
            expect(html.toLowerCase()).not.toContain(term.toLowerCase());
        }
    });
});
