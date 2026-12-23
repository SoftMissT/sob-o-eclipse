import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GM_RELEASE_CONFIG } from '../config/gmReleaseConfig';
import type { ModuleReleaseConfig, OriginRule } from '../types/system';
import { buildMergedCatalog } from '../utils/contentStore';
import { GlobalSearchModal } from './GlobalSearchModal';

// Marcadores neutros: origens de pacote com linhagens diferentes.
const HUNTER = 'MARCADOR-BUSCA-SEM-CAMPO';
const ONI = 'MARCADOR-BUSCA-LINHAGEM-SELADA';
const OTHER = 'MARCADOR-BUSCA-LINHAGEM-DESCONHECIDA';

const base = buildMergedCatalog(null);
const origin = (id: string, name: string, factionTrack?: string): OriginRule => ({
    ...base.origins[0],
    id,
    name,
    summary: name,
    abilities: [],
    factionTrack: factionTrack as OriginRule['factionTrack'],
});
const catalog = {
    ...base,
    origins: [
        origin('busca-sem-campo', HUNTER),
        origin('busca-oni', ONI, 'oni'),
        origin('busca-outra', OTHER, 'outra'),
    ],
    specializations: [],
};
const originsModule = GM_RELEASE_CONFIG.find((m) => m.id === 'origins-specializations')!;
const oniModule = GM_RELEASE_CONFIG.find((m) => m.id === 'oni-dossier')!;

const render = (modules: ModuleReleaseConfig[]) =>
    renderToStaticMarkup(
        <GlobalSearchModal
            isOpen
            onClose={() => {}}
            modules={modules}
            catalog={catalog}
            onNavigate={() => {}}
        />
    );

describe('busca global: mesmo critério de linhagem da tela de Origens & Classes', () => {
    it('com o oni-dossier fechado só entra Caçador (sem campo conta como Caçador)', () => {
        const html = render([
            { ...originsModule, released: true },
            { ...oniModule, released: false },
        ]);
        expect(html).toContain(HUNTER);
        expect(html).not.toContain(ONI);
        expect(html).not.toContain(OTHER);
    });

    it('com o oni-dossier liberado entra o item de Oni; linhagem desconhecida continua fora', () => {
        const html = render([
            { ...originsModule, released: true },
            { ...oniModule, released: true },
        ]);
        expect(html).toContain(HUNTER);
        expect(html).toContain(ONI);
        expect(html).not.toContain(OTHER);
    });
});
