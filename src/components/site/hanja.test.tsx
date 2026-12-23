import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from '../../App';
import { GM_RELEASE_CONFIG } from '../../config/gmReleaseConfig';
import type { ModuleId } from '../../types/system';
import { applyGmPreviewOverrides, buildMergedCatalog } from '../../utils/contentStore';
import { DataManagerModal } from '../DataManagerModal';
import { GlobalSearchModal } from '../GlobalSearchModal';
import { SealedModuleView, SealedVaultView } from '../SealedModuleView';
import { IntroContent } from './IntroOverlay';
import { getSiteSection, SITE_SECTIONS, type SiteSectionId } from './sections';

/**
 * Ideogramas só aparecem como hanja sul-coreano acompanhado da leitura em
 * hangul (ex.: 地圖 · 지도). Selos soltos de um caractere, inclusive o campo
 * `hanja` de gmReleaseConfig, não são renderizados.
 */
const IDEOGRAPH_RUN = /[一-鿿]+/g;
const HANGUL = /[가-힣]/;

/** Hanja de uma tela: as seções listadas, e o título da tela quando ele tem hanja próprio. */
const hanjaOf = (ids: readonly SiteSectionId[]) => ids.map((id) => getSiteSection(id).hanja);

// Tela do Sistema: a logo e o título da seção (navegação unificada em faixa horizontal).
const SISTEMA_HANJA = new Set(hanjaOf(['topo', 'sistema']));

function ideographRuns(html: string): string[] {
    return [...html.matchAll(IDEOGRAPH_RUN)].map((m) => m[0]);
}

function expectOnlyPairedHanja(html: string) {
    const runs = ideographRuns(html);
    for (const run of runs) {
        // A leitura em hangul vem logo depois (ruby <rt> ou "· hangul").
        const at = html.indexOf(run);
        expect(HANGUL.test(html.slice(at, at + 80)), `sem hangul perto de ${run}`).toBe(true);
    }
}

const allReleased = applyGmPreviewOverrides(
    GM_RELEASE_CONFIG,
    Object.fromEntries(GM_RELEASE_CONFIG.map((m) => [m.id, true])) as Partial<
        Record<ModuleId, boolean>
    >
);
const catalog = buildMergedCatalog(null);
const noop = () => {};

describe('hanja na interface', () => {
    it('os rótulos de seção têm hanja de dois caracteres e leitura em hangul', () => {
        for (const section of SITE_SECTIONS) {
            expect(section.hanja).toMatch(/^[一-鿿]{2}$/);
            expect(section.hangul).toMatch(/^[가-힣]{2}$/);
        }
    });

    it('a capa usa apenas hanja pareado com hangul, incluindo 日蝕', () => {
        const html = renderToStaticMarkup(<App />);
        const runs = new Set(ideographRuns(html));
        expect(runs.has('日蝕')).toBe(true);
        expectOnlyPairedHanja(html);
    });

    it('a tela do Sistema só mostra o hanja do Sistema e do título, pareados com hangul', () => {
        const html = renderToStaticMarkup(<App initialHash="#/sistema" />);
        expect(new Set(ideographRuns(html))).toEqual(SISTEMA_HANJA);
        expectOnlyPairedHanja(html);
    });

    it('a abertura usa o carimbo 日蝕 · 일식 pareado, sem ideograma solto', () => {
        const html = renderToStaticMarkup(<IntroContent />);
        expect(ideographRuns(html)).toEqual(['日蝕']);
        expectOnlyPairedHanja(html);
    });

    it('busca, painel do Mestre, telas de lacre e sessões não mostram selos de ideograma', () => {
        const htmls = [
            renderToStaticMarkup(
                <GlobalSearchModal
                    isOpen
                    onClose={noop}
                    modules={allReleased}
                    catalog={catalog}
                    onNavigate={noop}
                />
            ),
            renderToStaticMarkup(
                <DataManagerModal
                    isOpen
                    onClose={noop}
                    activePack={null}
                    onApplyContentPack={noop}
                    onClearContentPack={noop}
                    modules={GM_RELEASE_CONFIG}
                    onToggleModulePreview={noop}
                    onApplyGmConfigPreview={noop}
                    onResetGmPreview={noop}
                />
            ),
            renderToStaticMarkup(
                <SealedVaultView
                    modules={GM_RELEASE_CONFIG}
                    onSelectModule={noop}
                />
            ),
            ...GM_RELEASE_CONFIG.map((mod) =>
                renderToStaticMarkup(
                    <SealedModuleView
                        moduleConfig={mod}
                        onReturnOverview={noop}
                    />
                )
            ),
        ];
        for (const html of htmls) {
            expect(ideographRuns(html)).toEqual([]);
        }
    });
});
